import { parseCatalog } from "./catalog.js"

/** @param {string | null | undefined} raw @param {() => import("../data/types.ts").CatalogProduct[]} seed */
export function resolveCatalogProducts(raw, seed) {
  if (raw == null || raw === "") return seed()
  try {
    const data = JSON.parse(raw)
    if (!data || typeof data !== "object") return seed()
    const parsed = parseCatalog(data)
    if ("error" in parsed || parsed.products.length === 0) return seed()
    return parsed.products
  } catch {
    return seed()
  }
}