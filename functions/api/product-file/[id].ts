import type { PagesFunction } from "../../env.ts"
import { productImageFile } from "../../lib/catalog.ts"

export const onRequestGet: PagesFunction = async ({ env, params }) => {
  const key = params.id
  const id = decodeURIComponent(Array.isArray(key) ? (key[0] ?? "") : (key ?? ""))
  return productImageFile(env, id)
}