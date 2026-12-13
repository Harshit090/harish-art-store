import type { PagesFunction } from "../env.ts"
import { publicCatalogList } from "../lib/catalog.ts"
import { json } from "../lib/http.ts"

export const onRequestGet: PagesFunction = async ({ env }) => {
  const products = await publicCatalogList(env)
  return json({ products }, 200, { "cache-control": "no-store" })
}