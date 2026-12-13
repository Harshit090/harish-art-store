import { imageSlots } from "../../src/data/slots.ts"
import { imageError, publicUrls } from "../../src/lib/media.js"
import type { Env } from "../env.ts"
import { activePassword, isAdmin, loadAuth } from "./admin.js"
import { json } from "./http.ts"

const allowed: readonly string[] = imageSlots.map((slot) => slot.id)

type Meta = { type: string; updated: number }

function store(env: Env) {
  if (!env.MEDIA || !env.IMAGES) return null
  return { media: env.MEDIA, images: env.IMAGES }
}

async function manifest(env: Env): Promise<Record<string, Meta>> {
  const raw = await env.MEDIA?.get("manifest")
  if (!raw) return {}
  try {
    const data = JSON.parse(raw) as unknown
    if (!data || typeof data !== "object") return {}
    const out: Record<string, Meta> = {}
    for (const [id, value] of Object.entries(data)) {
      if (!value || typeof value !== "object") continue
      const type = "type" in value && typeof value.type === "string" ? value.type : ""
      const updated = "updated" in value && typeof value.updated === "number" ? value.updated : 0
      if (type && updated) out[id] = { type, updated }
    }
    return out
  } catch {
    return {}
  }
}

export async function mediaList(env: Env) {
  return json(publicUrls(await manifest(env)), 200, { "cache-control": "no-store" })
}

export async function mediaFile(env: Env, slot: string) {
  const meta = (await manifest(env))[slot]
  if (!meta || !allowed.includes(slot)) return json({ error: "No image" }, 404)
  const object = await env.IMAGES?.get(slot)
  if (!object) return json({ error: "No image" }, 404)
  return new Response(await object.arrayBuffer(), {
    headers: {
      "content-type": meta.type,
      "cache-control": "public, max-age=31536000, immutable",
    },
  })
}

async function requireAdmin(request: Request, env: Env) {
  const password = activePassword(await loadAuth(env.MEDIA), env.ADMIN_PASSWORD ?? "")
  if (await isAdmin(request.headers.get("cookie"), password)) return null
  return json({ error: "Sign in again." }, 401)
}

export async function saveImage(request: Request, env: Env) {
  const denied = await requireAdmin(request, env)
  if (denied) return denied
  const bucket = store(env)
  if (!bucket) return json({ error: "Image storage is not connected yet." }, 503)
  const slot = new URL(request.url).searchParams.get("slot") ?? ""
  const type = request.headers.get("content-type")?.split(";")[0] ?? ""
  const length = Number(request.headers.get("content-length") ?? 0)
  if (length > 4 * 1024 * 1024) return json({ error: "Keep the image under 4 MB." }, 400)
  const bytes = await request.arrayBuffer()
  const error = imageError(slot, type, bytes.byteLength, allowed)
  if (error) return json({ error }, 400)
  await bucket.images.put(slot, bytes, { httpMetadata: { contentType: type } })
  const next = await manifest(env)
  next[slot] = { type, updated: Date.now() }
  await bucket.media.put("manifest", JSON.stringify(next))
  return json({ ok: true })
}

export async function clearImage(request: Request, env: Env) {
  const denied = await requireAdmin(request, env)
  if (denied) return denied
  const bucket = store(env)
  if (!bucket) return json({ error: "Image storage is not connected yet." }, 503)
  const slot = new URL(request.url).searchParams.get("slot") ?? ""
  if (!allowed.includes(slot)) return json({ error: "That section is not on the page." }, 400)
  const next = await manifest(env)
  delete next[slot]
  await bucket.media.put("manifest", JSON.stringify(next))
  await bucket.images.delete(slot)
  return json({ ok: true })
}
