import type { PagesFunction } from "../../env.ts"
import { catalogProductById } from "../../lib/catalog.ts"
import { json } from "../../lib/http.ts"

export const onRequestGet: PagesFunction = async ({ env, params }) => {
  const key = params.id
  const id = decodeURIComponent(Array.isArray(key) ? (key[0] ?? "") : (key ?? ""))
  const product = await catalogProductById(env, id)
  if (!product) return json({ error: "Not found" }, 404)
  return json(product, 200, { "cache-control": "no-store" })
}