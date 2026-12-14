#!/usr/bin/env node
// Accessibility audit: Lighthouse on every page in the sitemap, in light and
// dark mode, at phone and desktop widths. Writes a punch list.
//
//   yarn start   (in another terminal)
//   yarn a11y    [base URL, default http://localhost:8080]

import { execFile } from "node:child_process"
import { mkdir, writeFile } from "node:fs/promises"
import { promisify } from "node:util"

const run = promisify(execFile)
// Pinned: Lighthouse 13 needs Node 22.19 or newer
const LIGHTHOUSE = "lighthouse@12.8.2"
const OUT = "a11y_reports"
const base = (process.argv[2] ?? "http://localhost:8080").replace(/\/$/, "")

const CONFIGS = ["light", "dark"].flatMap((scheme) =>
  ["phone", "desktop"].map((size) => ({ scheme, size, name: `${scheme} ${size}` })))

async function pagePaths() {
  const res = await fetch(`${base}/sitemap.xml`)
  if (!res.ok) throw new Error(`No sitemap at ${base} (HTTP ${res.status})`)
  const paths = [...(await res.text()).matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map(([, loc]) => new URL(loc).pathname)
  if (!paths.length) throw new Error("The sitemap lists no pages")
  return paths
}

async function audit(path, { scheme, size }) {
  const flags = `--headless=new --blink-settings=preferredColorScheme=${scheme === "dark" ? 0 : 1}`
  const args = ["--yes", LIGHTHOUSE, base + path, "--only-categories=accessibility",
    "--output=json", "--quiet", `--chrome-flags=${flags}`]
  if (size === "desktop") args.push("--preset=desktop")

  const { stdout } = await run("npx", args, { maxBuffer: 64 * 1024 * 1024, timeout: 120_000 })
  const report = JSON.parse(stdout)
  if (report.runtimeError) throw new Error(report.runtimeError.message)
  const broken = Object.values(report.audits).find((a) => a.scoreDisplayMode === "error")
  if (broken) throw new Error(`${broken.id}: ${broken.errorMessage}`)
  return report
}

const paths = await pagePaths()
await run("npx", ["--yes", LIGHTHOUSE, "--version"]) // download once, up front

const jobs = paths.flatMap((path) => CONFIGS.map((config) => ({ path, config })))
const findings = new Map() // audit id -> { title, help, places }
const errors = []
let done = 0

async function worker() {
  for (let job; (job = jobs.shift()); ) {
    const { path, config } = job
    try {
      const report = await audit(path, config)
      for (const a of Object.values(report.audits)) {
        if (a.score !== 0) continue
        const finding = findings.get(a.id) ??
          { title: a.title, help: a.description, places: new Map() }
        findings.set(a.id, finding)
        // Group by element, so one template problem reads as one line
        for (const { node } of a.details?.items ?? [{}]) {
          const key = node?.snippet ?? "(whole page)"
          const place = finding.places.get(key) ??
            { selector: node?.selector, why: node?.explanation, seen: new Set() }
          place.seen.add(`${path} (${config.name})`)
          finding.places.set(key, place)
        }
      }
    } catch (error) {
      errors.push(`${path} (${config.name}): ${error.message.split("\n")[0]}`)
    }
    process.stdout.write(`\r${++done}/${paths.length * CONFIGS.length} runs`)
  }
}

await Promise.all([worker(), worker(), worker(), worker()])

const lines = [
  "# Accessibility punch list",
  "",
  `${new Date().toISOString().slice(0, 10)}: ${paths.length} pages, ` +
    `${CONFIGS.length} configurations, ${findings.size} kinds of problem.`,
]
if (errors.length) {
  lines.push("", `## Incomplete: ${errors.length} runs failed`, "",
    ...errors.map((e) => `- ${e}`))
}
for (const [id, { title, help, places }] of findings) {
  lines.push("", `## ${title} (\`${id}\`)`, "", help, "")
  for (const [snippet, { selector, why, seen }] of places) {
    const where = [...seen]
    lines.push(`- [ ] \`${snippet}\``)
    if (selector) lines.push(`  - Selector: \`${selector}\``)
    if (why) lines.push(`  - ${why.replace(/\s+/g, " ")}`)
    lines.push(`  - ${where.length} runs, e.g. ${where.slice(0, 3).join("; ")}`)
  }
}

await mkdir(OUT, { recursive: true })
await writeFile(`${OUT}/punch-list.md`, lines.join("\n") + "\n")
console.log(`\n${findings.size} kinds of problem, ${errors.length} failed runs. ` +
  `See ${OUT}/punch-list.md`)
process.exitCode = errors.length ? 2 : findings.size ? 1 : 0
