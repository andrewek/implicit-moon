// Mermaid diagrams, drawn on the author's machine and committed to
// content/diagrams/.
// Readers get plain inline SVG, and Netlify never needs a browser.

import { execFileSync } from "node:child_process"
import { createHash } from "node:crypto"
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { pathToFileURL } from "node:url"

const DIR = "content/diagrams"
// Bump to redraw everything after changing the themes or renderer
const VERSION = "1"
const CHROME = process.env.CHROME_PATH ??
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

// Hex values mirror assets/tokens.css
const THEMES = {
  light: {
    primaryColor: "#f1f5f9", primaryTextColor: "#0f172a",
    primaryBorderColor: "#94a3b8", lineColor: "#64748b",
  },
  dark: {
    darkMode: true, background: "#0f172a",
    primaryColor: "#1e293b", primaryTextColor: "#f1f5f9",
    primaryBorderColor: "#64748b", lineColor: "#94a3b8",
  },
}

const used = new Set()

// Deploys only ever use the committed files: no drawing, no deleting. NETLIFY is
// set by Netlify itself; DRAW_DIAGRAMS comes from our netlify.toml.
const isDeploy = () =>
  process.env.DRAW_DIAGRAMS === "false" || Boolean(process.env.NETLIFY)

function draw(source, id, themeVariables) {
  const work = mkdtempSync(join(tmpdir(), "mermaid-"))
  try {
    const script = pathToFileURL(resolve("node_modules/mermaid/dist/mermaid.min.js"))
    const json = (value) => JSON.stringify(value).replace(/</g, "\\u003c")
    writeFileSync(join(work, "page.html"), `<!doctype html><meta charset="utf-8"><body>
<script src="${script}"></script>
<script>
  const show = (id, text) => {
    const bytes = new TextEncoder().encode(text)
    document.body.innerHTML = '<pre id="' + id + '">' +
      btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join("")) + "</pre>"
  }
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: "strict",
    theme: "base",
    themeVariables: ${json(themeVariables)},
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  })
  mermaid.render(${json(id)}, ${json(source)})
    .then(({ svg }) => show("svg", svg))
    .catch((error) => show("error", error.message))
</script>`)

    const dom = execFileSync(CHROME, [
      "--headless=new", `--user-data-dir=${join(work, "profile")}`,
      "--virtual-time-budget=10000", "--dump-dom",
      pathToFileURL(join(work, "page.html")).href,
    ], { encoding: "utf8", timeout: 60_000, stdio: ["ignore", "pipe", "ignore"] })

    const [, kind, data] = dom.match(/<pre id="(svg|error)">([^<]*)<\/pre>/) ?? []
    if (!kind) throw new Error("Chrome produced no diagram")
    const text = Buffer.from(data, "base64").toString("utf8")
    if (kind === "error") throw new Error(`Mermaid: ${text}`)
    return text
  } finally {
    rmSync(work, { recursive: true, force: true, maxRetries: 3 })
  }
}

function load(source, key, scheme) {
  const file = join(DIR, `${key}-${scheme}.svg`)
  used.add(`${key}-${scheme}.svg`)
  if (existsSync(file)) return readFileSync(file, "utf8")

  if (isDeploy()) {
    throw new Error(`Missing ${file}. Run "yarn build" locally and commit ${DIR}/.`)
  }
  console.log(`[mermaid] drawing ${file}`)
  const svg = draw(source, `m-${key}-${scheme}`, THEMES[scheme])
  mkdirSync(DIR, { recursive: true })
  writeFileSync(file, svg)
  return svg
}

// Screen readers have nothing to go on without these, so they're mandatory
const REQUIRED = {
  accTitle: /^[ \t]*accTitle[ \t]*:[ \t]*\S/m,
  accDescr: /^[ \t]*accDescr[ \t]*(:[ \t]*\S|\{\s*[^\s}])/m, // one line or { block }
}

function requireDescriptions(source, page) {
  const missing = Object.keys(REQUIRED).filter((name) => !REQUIRED[name].test(source))
  if (!missing.length) return
  throw new Error(
    `Mermaid diagram in ${page} is missing ${missing.join(" and ")}. ` +
    `Add "accTitle: ..." and "accDescr: ..." lines under the first line ` +
    `("${source.trim().split("\n")[0]}").`)
}

export function diagramHtml(source, page = "a post") {
  requireDescriptions(source, page)
  const key = createHash("sha256").update(VERSION + source).digest("hex").slice(0, 12)
  const light = load(source, key, "light")
  const dark = load(source, key, "dark")
  // Small screens may shrink a diagram to 70%; past that it scrolls instead
  const natural = Number(light.match(/viewBox="\S+ \S+ ([\d.]+)/)?.[1] ?? 0)
  const min = Math.min(Math.ceil(natural * 0.7), 480)

  // The inline display:none keeps feed readers from showing both copies
  return `<figure class="diagram" style="--diagram-min: ${min}px">` +
    `<div class="diagram-light">${light}</div>` +
    `<div class="diagram-dark" style="display:none">${dark}</div>` +
    "</figure>\n"
}

export function mermaidPlugin(eleventyConfig) {
  // We write these during a build, so don't let the dev server rebuild for them
  eleventyConfig.watchIgnores.add(`${DIR}/**`)

  eleventyConfig.amendLibrary("md", (md) => {
    const fence = md.renderer.rules.fence
    md.renderer.rules.fence = (tokens, idx, options, env, self) =>
      tokens[idx].info.trim() === "mermaid"
        ? diagramHtml(tokens[idx].content, env.page?.inputPath)
        : fence(tokens, idx, options, env, self)
  })

  // After a full local build, drop drawings no published page uses any more
  eleventyConfig.on("eleventy.before", () => used.clear())
  eleventyConfig.on("eleventy.after", ({ runMode }) => {
    if (runMode !== "build" || isDeploy() || !existsSync(DIR)) return
    for (const file of readdirSync(DIR)) {
      if (file.endsWith(".svg") && !used.has(file)) rmSync(join(DIR, file))
    }
  })
}
