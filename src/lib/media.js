export const imageTypes = ["image/jpeg", "image/png", "image/webp", "image/avif"]
export const maxImageBytes = 4 * 1024 * 1024

export function imageError(slot, type, bytes, allowed) {
  if (!allowed.includes(slot)) return "That section is not on the page."
  if (!imageTypes.includes(type)) return "Use a JPEG, PNG, WebP, or AVIF."
  if (!bytes) return "That file is empty."
  if (bytes > maxImageBytes) return "Keep the image under 4 MB."
  return ""
}

export function publicUrls(manifest) {
  const out = {}
  for (const [id, meta] of Object.entries(manifest ?? {})) {
    if (!meta?.type || !meta.updated) continue
    out[id] = `/api/media-file/${encodeURIComponent(id)}?v=${meta.updated}`
  }
  return out
}
