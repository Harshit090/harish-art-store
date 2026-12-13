import { imageSlots } from "../../src/data/slots.ts"
import { imageError, publicUrls } from "../../src/lib/media.js"
import type { Env } from "../env.ts"
import { activePassword, isAdmin, loadAuth } from "./admin.js"
import { json } from "./http.ts"
import { imageStorageReady } from "./storage.ts"

const allowed: readonly string[] = imageSlots.map((slot) => slot.id)

const imageUploadOff =
  "Section photo uploads need R2 in Cloudflare. The rest of the site still works; placeholders show until R2 is on."

type Meta = { type: string; updated: number }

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
  if (!imageStorageReady(env)) return json({ error: imageUploadOff }, 503)
  const media = env.MEDIA
  const images = env.IMAGES
  if (!media || !images) return json({ error: imageUploadOff }, 503)
  const slot = new URL(request.url).searchParams.get("slot") ?? ""
  const type = request.headers.get("content-type")?.split(";")[0] ?? ""
  const length = Number(request.headers.get("content-length") ?? 0)
  if (length > 4 * 1024 * 1024) return json({ error: "Keep the image under 4 MB." }, 400)
  const bytes = await request.arrayBuffer()
  const error = imageError(slot, type, bytes.byteLength, allowed)
  if (error) return json({ error }, 400)
  await images.put(slot, bytes, { httpMetadata: { contentType: type } })
  const next = await manifest(env)
  next[slot] = { type, updated: Date.now() }
  await media.put("manifest", JSON.stringify(next))
  return json({ ok: true })
}

export async function clearImage(request: Request, env: Env) {
  const denied = await requireAdmin(request, env)
  if (denied) return denied
  if (!imageStorageReady(env)) return json({ error: imageUploadOff }, 503)
  const media = env.MEDIA
  const images = env.IMAGES
  if (!media || !images) return json({ error: imageUploadOff }, 503)
  const slot = new URL(request.url).searchParams.get("slot") ?? ""
  if (!allowed.includes(slot)) return json({ error: "That section is not on the page." }, 400)
  const next = await manifest(env)
  delete next[slot]
  await media.put("manifest", JSON.stringify(next))
  await images.delete(slot)
  return json({ ok: true })
}
