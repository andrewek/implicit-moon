import { DateTime } from "luxon"
import yaml from "js-yaml"
import syntaxHighlight from "@11ty/eleventy-plugin-syntaxhighlight"
import { moonSvg } from "./lib/moon.js"
import { mermaidPlugin } from "./lib/mermaid.js"
import { mathPlugin } from "./lib/math.js"
import { chartsPlugin } from "./lib/charts.js"
import { embedsPlugin } from "./lib/embeds.js"
import { photosPlugin } from "./lib/photos.js"
import footnote from "markdown-it-footnote"
import anchor from "markdown-it-anchor"
import { feedPlugin } from "@11ty/eleventy-plugin-rss"
import metadata from "./_data/metadata.js"

export default async function(eleventyConfig) {
  // Use .eleventyignore in lieu of .gitignore
  eleventyConfig.setUseGitIgnore(false);

  // YAML files in _data/. CORE_SCHEMA leaves dates as the strings we wrote
  eleventyConfig.addDataExtension("yaml", (contents) =>
    yaml.load(contents, { schema: yaml.CORE_SCHEMA }))

  // The Sveltia CMS editor at /admin/
  eleventyConfig.addPassthroughCopy({ "admin": "admin" })

  // Highlight our syntax please
  eleventyConfig.addPlugin(syntaxHighlight)

  // RSS feed of every post, full text, newest first
  eleventyConfig.addPlugin(feedPlugin, {
    type: "rss",
    outputPath: "/feed.xml",
    collection: { name: "posts", limit: 0 },
    metadata: {
      language: metadata.language,
      title: metadata.title,
      subtitle: metadata.description,
      base: `${metadata.url}/`,
      author: { name: metadata.author.name },
    },
  })

  // ```mermaid blocks become committed SVGs; see lib/mermaid.js
  eleventyConfig.addPlugin(mermaidPlugin)

  eleventyConfig.addPlugin(mathPlugin)

  // <!-- chart: column --> above a table; see lib/charts.js
  eleventyConfig.addPlugin(chartsPlugin)

  // A YouTube link on its own line; see lib/embeds.js
  eleventyConfig.addPlugin(embedsPlugin)

  // The photo gallery; see lib/photos.js
  eleventyConfig.addPlugin(photosPlugin)

  // [^1] footnotes, numbered without the default square brackets
  eleventyConfig.amendLibrary("md", (md) => {
    md.use(footnote)
    md.renderer.rules.footnote_caption = (tokens, idx) =>
      String(tokens[idx].meta.id + 1)
  })

  // Give h2-h4 an id and a small "#" link to it
  eleventyConfig.amendLibrary("md", (md) => {
    md.use(anchor, {
      level: [2, 3, 4],
      slugify: eleventyConfig.getFilter("slugify"),
      // Wrap the heading text, so screen readers hear only the heading itself
      permalink: anchor.permalink.headerLink({ class: "heading-anchor" }),
    })
  })

  // [{ level, id, html }] for the h2s and h3s, for a table of contents
  eleventyConfig.addFilter("headings", (content = "") =>
    [...content.matchAll(/<h([23]) id="([^"]+)"[^>]*>([\s\S]*?)<\/h\1>/g)]
      .map(([, level, id, inner]) => ({
        level: Number(level),
        id,
        html: inner
          .replace(/<[^>]+>/g, "")
          .trim(),
      })))

  eleventyConfig.addPassthroughCopy({ "./assets/footnotes.js": "footnotes.js" })

  eleventyConfig.addPassthroughCopy({ "./assets/favicon.svg": "favicon.svg" })

  eleventyConfig.addPassthroughCopy({ "./assets/og-image.png": "og-image.png" })

  // Every topic tag in use, alphabetically. Drives /tags/ and /tags/<tag>/
  eleventyConfig.addCollection("tagList", (api) => {
    const tags = api.getAll().flatMap((item) => item.data.tags ?? [])
    return [...new Set(tags)]
      .filter((tag) => tag !== "posts")
      .sort((a, b) => a.localeCompare(b))
  })

  // Pass tailwind-generated styles through
  eleventyConfig.addPassthroughCopy({
    "./assets/out.css": "style.css"
  })

  eleventyConfig.addFilter("humanizedDate", (dateObj) => {
    // Formatting tokens for Luxon: https://moment.github.io/luxon/#/formatting?id=table-of-tokens
    return DateTime.fromJSDate(dateObj, { zone: "utc" }).toFormat("LLLL d, yyyy");
  });

  eleventyConfig.addFilter("machineDate", (dateObj) => {
    return DateTime.fromJSDate(dateObj, {zone: "utc"}).toISODate()
  });

  eleventyConfig.addFilter("moonPhase", moonSvg)

  // Rough estimate from the rendered HTML, at 225 words per minute
  eleventyConfig.addFilter("readingTime", (html = "") => {
    const words = html.replace(/<table class="charts-css[\s\S]*?<\/table>/g, " ").replace(/<svg[\s\S]*?<\/svg>/g, " ").replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean)
    return `${Math.max(1, Math.round(words.length / 225))} min read`
  })

  // Drop the "posts" tag we add to everything; it isn't interesting to readers
  eleventyConfig.addFilter("topicTags", (tags = []) =>
    tags.filter((tag) => tag !== "posts"))

  // [{ year, posts }], newest first
  eleventyConfig.addFilter("byYear", (posts = []) => {
    const years = new Map()
    for (const post of [...posts].reverse()) {
      const year = post.date.getUTCFullYear()
      if (!years.has(year)) years.set(year, [])
      years.get(year).push(post)
    }
    return [...years].map(([year, posts]) => ({ year, posts }))
  })
};

export const config = {
  templateFormats: [
    "md",
    "njk",
    "html"
  ],

  // Process *.md as NJK
  markdownTemplateEngine: "njk",

  // Process *.html as NJK
  htmlTemplateEngine: "njk",

  dir: {
    input: "content",
    includes: "../_includes",
    data: "../_data",
    output: "_site"
  },
}
