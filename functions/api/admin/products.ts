import type { PagesFunction } from "../../env.ts"
import { adminCatalogList } from "../../lib/catalog.ts"
import { json } from "../../lib/http.ts"

export const onRequestGet: PagesFunction = async ({ env }) => {
  return json(await adminCatalogList(env), 200, { "cache-control": "no-store" })
}