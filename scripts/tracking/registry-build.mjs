import { writeFileSync } from "node:fs"
import path from "node:path"
import { placeDefs, transactionDefs, deferred } from "./catalog.mjs"
import { sha256File, tracking } from "./lib.mjs"

function files(list) {
  return list.map((rel) => ({ path: rel, sha256: sha256File(rel) }))
}

export function buildRegistry() {
  return {
    places: placeDefs.map((item) => ({
      ...item,
      files: files(item.files),
      status: "LOCKED",
      lastChange: "baseline",
      requestedBy: "baseline",
    })),
    transactions: transactionDefs.map((item) => ({
      ...item,
      files: files(item.files),
      status: "LOCKED",
      lastChange: "baseline",
      requestedBy: "baseline",
    })),
    deferred,
  }
}

export function writeRegistry(registry = buildRegistry()) {
  writeFileSync(path.join(tracking, "registry.json"), JSON.stringify(registry, null, 2) + "\n")
  return registry
}
