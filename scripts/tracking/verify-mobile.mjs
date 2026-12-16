import { readFile, writeFile } from "node:fs/promises"
import path from "node:path"
import { routes, mobileViewports, shotName, settle, playwright, base, tracking, diffRatio } from "./lib.mjs"

const allow = new Set((process.env.MOBILE_ALLOW || "").split(",").filter(Boolean))
const { chromium } = await playwright()
const browser = await chromium.launch()
const page = await (await browser.newContext()).newPage()
const report = []
const failures = []

for (const [name, route] of routes) {
  for (const [width, height] of mobileViewports) {
    await page.setViewportSize({ width, height })
    await page.goto(base + route, { waitUntil: "domcontentloaded", timeout: 30000 })
    await settle(page)
    const file = shotName("mobile", name, width, height)
    const buffer = await page.screenshot({ animations: "disabled" })
    const after = path.join(tracking, "mobile-before-after", file.replace(/^mobile__/, "").replace(/\.png$/, "__after.png"))
    await writeFile(after, buffer)
    const baseline = await readFile(path.join(tracking, "baseline/screenshots", file))
    const ratio = diffRatio(buffer, baseline)
    const pct = Number((ratio * 100).toFixed(3))
    const key = `${name}@${width}x${height}`
    const expectedChange = allow.has(name) || allow.has(key) || allow.has("*")
    report.push({ route, viewport: `${width}x${height}`, pixelPct: pct, expectedChange })
    process.stdout.write(`${name} ${width}x${height} px ${pct}% ${expectedChange ? "allowed" : "frozen"}\n`)
    if (!expectedChange && ratio > 0.002) failures.push(`${name} ${width}x${height} unexpected mobile diff ${pct}%`)
  }
}
await browser.close()
await writeFile(path.join(tracking, "mobile-verify.json"), JSON.stringify({ report, failures }, null, 2))
if (failures.length) {
  console.error(failures.join("\n"))
  process.exit(1)
}
console.log("verify:mobile passed")
