// Charts from ordinary Markdown tables, drawn with Charts.css. Put
// <!-- chart: column --> (or bar) above a table: the first column is the labels,
// every other column is a series of numbers. No script reaches the reader.

const TYPES = ["column", "bar"]
const MAX_SERIES = 4 // as many colours as assets/charts.css defines
const MARKER = /^<!--\s*chart\b([\s\S]*?)-->$/

// The smallest tidy top value that splits into four equal steps
function scaleFor(max) {
  const power = 10 ** Math.floor(Math.log10(max / 4 || 1))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s * 4 >= max)
  return step * 4
}

// The table's cell text, as a list of rows
function readRows(tokens) {
  const rows = []
  for (const [i, token] of tokens.entries()) {
    if (token.type === "tr_open") rows.push([])
    if (token.type === "inline") rows.at(-1).push(tokens[i].content.trim())
  }
  return rows
}

export function chartHtml(type, [head, ...body], escape, fail) {
  const names = head.slice(1)
  if (!names.length || !body.length) fail("needs a label column, a number column and a row")
  if (names.length > MAX_SERIES) fail(`can show at most ${MAX_SERIES} number columns`)

  const values = body.map(([label, ...cells]) => cells.map((cell) => {
    const value = Number(cell.replace(/,/g, ""))
    if (!cell || !Number.isFinite(value) || value < 0) {
      fail(`row "${label}" has "${cell}" where a number of 0 or more is needed`)
    }
    return value
  }))
  const top = scaleFor(Math.max(...values.flat()))
  const ticks = [0, 1, 2, 3, 4].map((n) => (top / 4) * n)
  if (type === "column") ticks.reverse()

  const classes = ["charts-css", type, "show-labels", "show-primary-axis",
    "show-4-secondary-axes", type === "bar" ? "data-spacing-5" : "data-spacing-2", names.length > 1 && "multiple"]
  const legend = names.length > 1
    ? `<ul class="charts-css legend legend-inline legend-square">` +
      names.map((name) => `<li>${escape(name)}</li>`).join("") + "</ul>"
    : `<p class="chart-title">${escape(names[0])}</p>`
  const rows = body.map(([label], r) =>
    `<tr><th scope="row">${escape(label)}</th>` +
    values[r].map((v, s) =>
      `<td style="--size:${+(v / top).toFixed(4)};--color:var(--series-${s + 1})"></td>`
    ).join("") + "</tr>")

  // Hidden inline so feed readers, which drop our CSS, show only the data table.
  // Screen readers get that table too, not the picture.
  return `<div class="chart-visual chart-${type}" style="display:none" aria-hidden="true">` +
    legend +
    `<div class="chart-plot" style="--rows:${body.length}">` +
    `<ol class="chart-ticks">${ticks.map((t) => `<li>${t.toLocaleString("en-US")}</li>`).join("")}</ol>` +
    `<table class="${classes.filter(Boolean).join(" ")}"><tbody>${rows.join("")}</tbody></table>` +
    "</div></div>"
}

export function chartsPlugin(eleventyConfig) {
  eleventyConfig.addPassthroughCopy({
    "node_modules/charts.css/dist/charts.min.css": "charts.css",
    "assets/charts.css": "chart-theme.css",
  })

  eleventyConfig.amendLibrary("md", (md) => {
    md.core.ruler.push("charts", (state) => {
      const { tokens, env } = state
      for (let i = 0; i < tokens.length; i++) {
        const marker = tokens[i].type === "html_block" && tokens[i].content.trim().match(MARKER)
        if (!marker) continue

        const fail = (why) => {
          throw new Error(`Chart in ${env.page?.inputPath ?? "a post"} ${why}.`)
        }
        const type = marker[1].replace(/^\s*:/, "").trim()
        if (!TYPES.includes(type)) fail(`has type "${type}"; use ${TYPES.join(" or ")}`)
        if (tokens[i + 1]?.type !== "table_open") fail("has no table directly below its comment")

        const end = tokens.findIndex((t, j) => j > i && t.type === "table_close")
        const table = tokens.slice(i + 1, end + 1)
        const block = new state.Token("html_block", "", 0)
        block.content = '<figure class="chart">' +
          chartHtml(type, readRows(table), md.utils.escapeHtml, fail) +
          "<details><summary>Show data</summary>\n" +
          md.renderer.render(table, md.options, env) +
          "</details></figure>\n"
        tokens.splice(i, end - i + 1, block)
      }
    })
  })
}
