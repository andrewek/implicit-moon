// TeX math, typeset to inline SVG at build time with MathJax. Readers download
// no script or fonts, and the glyphs take the text colour in light, dark and print.

import { mathjax } from "@mathjax/src/js/mathjax.js"
import { TeX } from "@mathjax/src/js/input/tex.js"
import { SVG } from "@mathjax/src/js/output/svg.js"
import { liteAdaptor } from "@mathjax/src/js/adaptors/liteAdaptor.js"
import { RegisterHTMLHandler } from "@mathjax/src/js/handlers/html.js"
import { SerializedMmlVisitor } from "@mathjax/src/js/core/MmlTree/SerializedMmlVisitor.js"
import { STATE } from "@mathjax/src/js/core/MathItem.js"
import "@mathjax/src/js/util/asyncLoad/esm.js"
import "@mathjax/src/js/input/tex/base/BaseConfiguration.js"
import "@mathjax/src/js/input/tex/ams/AmsConfiguration.js"
import "@mathjax/src/js/input/tex/newcommand/NewcommandConfiguration.js"
import { tex } from "@mdit/plugin-tex"

const adaptor = liteAdaptor()
RegisterHTMLHandler(adaptor)

const output = new SVG({ fontCache: "local", linebreaks: { inline: false } })
const doc = mathjax.document("", {
  InputJax: new TeX({
    packages: ["base", "ams", "newcommand"],
    // A typo should fail the build, not publish a red error box
    formatError: (_jax, error) => { throw error },
  }),
  OutputJax: output,
})
// Rendering is synchronous, so load every glyph range up front
await output.font.loadDynamicFiles()

const visitor = new SerializedMmlVisitor()

export function mathHtml(source, display, page = "a post") {
  try {
    const svg = adaptor.innerHTML(doc.convert(source, { display }))
    // The SVG is only a picture; screen readers get the same math as MathML
    const mathml = visitor.visitTree(doc.convert(source, { display, end: STATE.CONVERT }))
      .replace(/ data-latex(-item)?="[^"]*"/g, "")
      .replace(/\n\s*/g, "")
    const tag = display ? "div" : "span"
    return `<${tag} class="math${display ? " math-display" : ""}">` +
      svg.replace("<svg ", '<svg aria-hidden="true" ') +
      // Hidden inline so that feed readers, which drop our CSS, hide it too
      `<span style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)">${mathml}</span>` +
      `</${tag}>`
  } catch (error) {
    throw new Error(`Bad TeX in ${page}: ${error.message} ("${source.trim()}")`)
  }
}

export function mathPlugin(eleventyConfig) {
  // $inline$ and $$display$$
  eleventyConfig.amendLibrary("md", (md) => {
    md.use(tex, {
      render: (source, display, env) => mathHtml(source, display, env.page?.inputPath),
    })
  })
}
