import type { PagesFunction } from "../../env.ts"
import { mediaFile } from "../../lib/images.ts"

export const onRequestGet: PagesFunction = ({ env, params }) => {
  const key = params.key
  const slot = decodeURIComponent(Array.isArray(key) ? (key[0] ?? "") : (key ?? ""))
  return mediaFile(env, slot)
}
