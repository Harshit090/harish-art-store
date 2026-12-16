import { writeFileSync } from "node:fs"
import path from "node:path"
import { placeDefs, transactionDefs } from "./catalog.mjs"
import { loadRegistry, sha256File, tracking } from "./lib.mjs"

const change = process.argv[2] || "mobile-pass"
const registry = loadRegistry()
const defs = new Map([...placeDefs, ...transactionDefs].map((item) => [item.id, item]))

for (const item of [...registry.places, ...registry.transactions]) {
  const def = defs.get(item.id)
  if (!def) continue
  const next = def.files.map((rel) => ({ path: rel, sha256: sha256File(rel) }))
  const changed = JSON.stringify(next) !== JSON.stringify(item.files)
  item.files = next
  if (def.behaviour) item.behaviour = def.behaviour
  if (def.renders) item.renders = def.renders
  if (changed) {
    item.lastChange = change
    item.requestedBy = change
    item.status = "LOCKED"
    console.log("updated", item.id)
  }
}
writeFileSync(path.join(tracking, "registry.json"), JSON.stringify(registry, null, 2) + "\n")
