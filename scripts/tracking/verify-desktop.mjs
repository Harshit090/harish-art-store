import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import { routes, desktopViewports, shotName, settle, domContract, contractKey, playwright, base, tracking, diffRatio } from "./lib.mjs"

const contracts = JSON.parse(await readFile(path.join(tracking, "baseline/dom-contract.json"), "utf8"))
const { chromium } = await playwright()
const browser = await chromium.launch()
const page = await (await browser.newContext()).newPage()
const dir = await mkdtemp(path.join(tmpdir(), "desktop-"))
const failures = []
const report = []

for (const [name, route] of routes) {
  for (const [width, height] of desktopViewports) {
    await page.setViewportSize({ width, height })
    await page.goto(base + route, { waitUntil: "domcontentloaded", timeout: 30000 })
    await settle(page)
    const file = shotName("desktop", name, width, height)
    const fresh = path.join(dir, file)
    const buffer = await page.screenshot({ path: fresh, animations: "disabled" })
    const baseline = await readFile(path.join(tracking, "baseline/screenshots", file))
    const ratio = diffRatio(buffer, baseline)
    const current = await domContract(page)
    const expected = contracts[contractKey(name, width, height)]
    const domSame = JSON.stringify(current) === JSON.stringify(expected)
    const pct = (ratio * 100).toFixed(3)
    report.push({ route, viewport: `${width}x${height}`, pixelPct: Number(pct), domSame })
    process.stdout.write(`${name} ${width}x${height} px ${pct}% dom ${domSame ? "ok" : "DIFF"}\n`)
    if (ratio > 0.002) failures.push(`${name} ${width}x${height} pixel diff ${pct}%`)
    if (!domSame) failures.push(`${name} ${width}x${height} DOM contract differs`)
  }
}
await browser.close()
await rm(dir, { recursive: true, force: true })
await writeFile(path.join(tracking, "desktop-verify.json"), JSON.stringify({ report, failures }, null, 2))
if (failures.length) {
  console.error(failures.join("\n"))
  process.exit(1)
}
console.log("verify:desktop passed")
