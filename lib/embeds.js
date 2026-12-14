// A YouTube link on a line of its own becomes a click-to-play preview. The title
// and thumbnail are fetched once on the author's machine and committed to
// content/embeds/. Readers contact YouTube only if they press play.

import { execFileSync } from "node:child_process"
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { join } from "node:path"

const DIR = "content/embeds"

// Deploys only ever use the committed files: no fetching, no deleting
const isDeploy = () =>
  process.env.FETCH_EMBEDS === "false" || Boolean(process.env.NETLIFY)

const used = new Set()

// Runs in a child process, because Markdown rendering can't wait on a promise
const FETCH = `
const id = process.argv[1]
const get = async (url) => {
  const response = await fetch(url, { signal: AbortSignal.timeout(20000) })
  if (!response.ok) throw new Error(response.status + " from " + url)
  return response
}
const run = async () => {
  const video = "https://www.youtube.com/watch?v=" + id
  const info = await (await get("https://www.youtube.com/oembed?format=json&url=" + encodeURIComponent(video))).json()
  // Not every video has the large thumbnail
  const thumb = "https://i.ytimg.com/vi/" + id + "/"
  const image = await get(thumb + "maxresdefault.jpg").catch(() => get(thumb + "hqdefault.jpg"))
  process.stdout.write(JSON.stringify({
    title: info.title,
    author: info.author_name,
    image: Buffer.from(await image.arrayBuffer()).toString("base64"),
  }))
}
run().catch((error) => { process.stderr.write(error.message); process.exit(1) })
`

// The video id and start time, or null if this isn't a YouTube video link
export function parseYouTube(text) {
  if (!/^https?:\/\/\S+$/.test(text) || !URL.canParse(text)) return null
  const url = new URL(text)
  const host = url.hostname.replace(/^(www|m)\./, "")
  const id = host === "youtu.be" ? url.pathname.slice(1)
    : host !== "youtube.com" ? null
    : url.pathname === "/watch" ? url.searchParams.get("v")
    : url.pathname.match(/^\/(?:shorts|live|embed)\/([^/]+)/)?.[1]
  if (!/^[\w-]{11}$/.test(id ?? "")) return null

  // t=90, t=90s, t=1h2m3s or start=90
  const time = url.searchParams.get("t") ?? url.searchParams.get("start") ?? ""
  const [, h = 0, m = 0, s = 0] = time.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/) ?? []
  return { id, start: h * 3600 + m * 60 + Number(s) }
}

function load(id, page) {
  const json = join(DIR, `youtube-${id}.json`)
  const image = join(DIR, `youtube-${id}.jpg`)
  used.add(`youtube-${id}.json`).add(`youtube-${id}.jpg`)
  if (existsSync(json) && existsSync(image)) return JSON.parse(readFileSync(json, "utf8"))

  if (isDeploy()) {
    throw new Error(`Missing ${json} or its image. Run "yarn build" locally and commit ${DIR}/.`)
  }
  console.log(`[embeds] fetching YouTube video ${id}`)
  let fetched
  try {
    fetched = JSON.parse(execFileSync(process.execPath, ["-e", FETCH, "--", id],
      { encoding: "utf8", timeout: 60_000, maxBuffer: 10_000_000, stdio: "pipe" }))
  } catch (error) {
    throw new Error(`Can't embed YouTube video ${id} in ${page}: ` +
      `${error.stderr || error.message}. Is it public and embeddable?`)
  }
  const { image: data, ...info } = fetched
  mkdirSync(DIR, { recursive: true })
  writeFileSync(image, Buffer.from(data, "base64"))
  writeFileSync(json, JSON.stringify(info, null, 2) + "\n")
  return info
}

export function embedHtml({ id, start }, escape, page = "a post") {
  const { title, author } = load(id, page)
  const href = `https://www.youtube.com/watch?v=${id}${start ? `&amp;t=${start}s` : ""}`
  // Without JavaScript the preview is simply a link to YouTube
  return `<figure class="embed">` +
    `<a class="embed-link" href="${href}" data-youtube="${id}" data-start="${start}" ` +
    `data-title="${escape(title)}" aria-label="Play video: ${escape(title)}">` +
    `<img src="/embeds/youtube-${id}.jpg" alt="" width="640" height="360" loading="lazy">` +
    `</a><figcaption><a href="${href}">${escape(title)}</a> · ${escape(author)} on YouTube` +
    "</figcaption></figure>\n"
}

export function embedsPlugin(eleventyConfig) {
  eleventyConfig.watchIgnores.add(`${DIR}/**`)
  eleventyConfig.addPassthroughCopy({ "assets/embeds.js": "embeds.js" })

  eleventyConfig.amendLibrary("md", (md) => {
    md.core.ruler.push("embeds", (state) => {
      const { tokens, env } = state
      for (let i = 0; i + 2 < tokens.length; i++) {
        // Only a top-level paragraph that is nothing but the URL
        if (tokens[i].type !== "paragraph_open" || tokens[i].level !== 0) continue
        const video = parseYouTube(tokens[i + 1].content.trim())
        if (!video) continue
        const block = new state.Token("html_block", "", 0)
        block.content = embedHtml(video, md.utils.escapeHtml, env.page?.inputPath)
        tokens.splice(i, 3, block)
      }
    })
  })

  // Copy the thumbnails in use (a new one may not exist when a build starts),
  // and after a full local build drop the files no published page uses
  eleventyConfig.on("eleventy.before", () => used.clear())
  eleventyConfig.on("eleventy.after", ({ dir, runMode }) => {
    if (!existsSync(DIR)) return
    for (const file of readdirSync(DIR)) {
      if (used.has(file) && file.endsWith(".jpg")) {
        mkdirSync(join(dir.output, "embeds"), { recursive: true })
        copyFileSync(join(DIR, file), join(dir.output, "embeds", file))
      } else if (!used.has(file) && runMode === "build" && !isDeploy() && /^youtube-/.test(file)) {
        rmSync(join(DIR, file))
      }
    }
  })
}
