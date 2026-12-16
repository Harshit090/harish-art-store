import { readFileSync, existsSync } from "node:fs"
import path from "node:path"
import { sha256File, tracking, base, loadRegistry } from "./lib.mjs"

const registry = loadRegistry()
const log = existsSync(path.join(tracking, "CHANGE_LOG.md")) ? readFileSync(path.join(tracking, "CHANGE_LOG.md"), "utf8") : ""
const failures = []

function authorised(id) {
  return log.split(/^## /m).slice(1).some((entry) => {
    if (entry.startsWith("CHG-000")) return false
    return entry.includes(id) && /Status: APPLIED/.test(entry)
  })
}

console.log("file | owner | recorded | disk | changelog")
for (const item of [...registry.places, ...registry.transactions]) {
  for (const file of item.files) {
    let disk = ""
    try {
      disk = sha256File(file.path)
    } catch {
      failures.push(`${file.path} missing`)
      console.log(`${file.path} | ${item.id} | MISSING`)
      continue
    }
    if (disk === file.sha256) continue
    const ok = authorised(item.id)
    console.log(`${file.path} | ${item.id} | ${file.sha256.slice(0, 8)} | ${disk.slice(0, 8)} | ${ok ? "yes" : "NO"}`)
    if (!ok) failures.push(`${item.id} ${file.path} changed without a CHANGE_LOG entry`)
  }
}

const modesPath = path.join(tracking, "baseline/product-modes.json")
const apiPath = path.join(tracking, "baseline/api-contract.json")
if (!existsSync(modesPath) || !existsSync(apiPath)) {
  failures.push("baseline contracts missing")
} else {
  const expectedModes = JSON.parse(readFileSync(modesPath, "utf8"))
  const contract = JSON.parse(readFileSync(apiPath, "utf8"))
  try {
    const live = await fetch(`${base}/api/products`)
    const body = await live.json()
    const liveModes = {}
    for (const product of body.products || []) {
      liveModes[product.id] = {
        purchaseMode: product.purchaseMode,
        hasPrice: product.pricePaise != null,
        published: product.published !== false,
        occasions: product.occasions,
      }
    }
    if (JSON.stringify(liveModes) !== JSON.stringify(expectedModes.products)) {
      failures.push("GET /api/products does not match product-modes.json")
      console.log("product-modes | DIFF")
    } else {
      console.log(`product-modes | match ${Object.keys(liveModes).length}`)
    }
    for (const test of contract.cases) {
      const res = await fetch(`${base}${test.path}`, {
        method: test.method,
        headers: test.body ? { "content-type": "application/json" } : undefined,
        body: test.body ? JSON.stringify(test.body) : undefined,
      })
      const text = await res.text()
      let json = null
      try {
        json = JSON.parse(text)
      } catch {
        json = null
      }
      const statuses = Array.isArray(test.status) ? test.status : [test.status]
      const statusOk = statuses.includes(res.status)
      const keys = test.bodyKeys || []
      const keysOk = keys.length === 0 || res.status === 429 || (json && keys.every((key) => key in json))
      console.log(`${test.method} ${test.path} ${test.case} | ${res.status} | ${statusOk && keysOk ? "ok" : "FAIL"}`)
      if (!statusOk || !keysOk) failures.push(`${test.case} expected ${statuses.join("|")} got ${res.status}`)
    }
  } catch (error) {
    failures.push(`API server unreachable at ${base}: ${error.message}`)
  }
}

if (failures.length) {
  console.error(failures.join("\n"))
  process.exit(1)
}
console.log("track:check passed")
