import { products as seedProducts } from "../../src/data/products.ts"
import type { CatalogProduct } from "../../src/data/types.ts"
import { parseCatalog, productImageUrl, productObjectKey, publicProducts } from "../../src/lib/catalog.js"
import type { Env } from "../env.ts"
import { activePassword, isAdmin, loadAuth } from "./admin.js"
import { imageError } from "../../src/lib/media.js"
import { json } from "./http.ts"
import { catalogStorageReady, imageStorageReady } from "./storage.ts"

const catalogKey = "catalog"
const imageMetaKey = "product-manifest"
const imageUploadOff =
  "Photo uploads need R2 in Cloudflare. You can still edit the catalogue without photos until R2 is on."

type ImageMeta = { type: string; updated: number }
type Store = { products: CatalogProduct[]; updatedAt: number }

async function imageManifest(env: Env): Promise<Record<string, ImageMeta>> {
  const raw = await env.MEDIA?.get(imageMetaKey)
  if (!raw) return {}
  try {
    const data = JSON.parse(raw) as unknown
    if (!data || typeof data !== "object") return {}
    return data as Record<string, ImageMeta>
  } catch {
    return {}
  }
}

function mergeImages(products: CatalogProduct[], manifest: Record<string, ImageMeta>) {
  return products.map((product) => {
    const meta = manifest[product.id]
    if (!meta?.updated) return product
    return { ...product, imageUpdated: meta.updated }
  })
}

export async function readStore(env: Env): Promise<Store> {
  const raw = await env.MEDIA?.get(catalogKey)
  if (!raw) return { products: [], updatedAt: 0 }
  try {
    const data = JSON.parse(raw) as unknown
    if (!data || typeof data !== "object") return { products: [], updatedAt: 0 }
    const parsed = parseCatalog(data)
    if ("error" in parsed) return { products: [], updatedAt: 0 }
    const updatedAt = "updatedAt" in data && typeof data.updatedAt === "number" ? data.updatedAt : 0
    const manifest = await imageManifest(env)
    return { products: mergeImages(parsed.products, manifest), updatedAt }
  } catch {
    return { products: [], updatedAt: 0 }
  }
}

async function writeStore(env: Env, products: CatalogProduct[]) {
  if (!catalogStorageReady(env)) return
  const manifest = await imageManifest(env)
  const merged = products.map((product) => {
    const meta = manifest[product.id]
    const { imageUpdated: _drop, imageUrl: _u, ...rest } = product
    return meta?.updated ? { ...rest, imageUpdated: meta.updated } : rest
  })
  await env.MEDIA?.put(catalogKey, JSON.stringify({ updatedAt: Date.now(), products: merged }))
}

export function seedFromNotebook(): CatalogProduct[] {
  return seedProducts
    .filter((p) => !p.testCheckout)
    .map((p) => ({
      id: p.id,
      name: p.name,
      summary: p.summary,
      occasions: p.occasions,
      categories: p.categories,
      purchaseMode: p.purchaseMode,
      pricePaise: p.pricePaise,
      tone: p.tone,
      edition: p.edition,
      variants: p.variants,
      published: true,
      kind:
        p.categories.includes("wall-art") || p.categories.includes("digital") ? ("print" as const) : ("gift" as const),
    }))
}

export async function orderCatalogProduct(env: Env, id: string) {
  const { products } = await readStore(env)
  return products.find((item) => item.id === id && item.published) ?? null
}

export async function catalogProductById(env: Env, id: string) {
  const { products } = await readStore(env)
  const product = products.find((item) => item.id === id && item.published)
  if (!product) return null
  const list = publicProducts([product])
  return list[0] ?? null
}

export async function catalogProductByIdAdmin(env: Env, id: string) {
  const { products } = await readStore(env)
  return products.find((item) => item.id === id) ?? null
}

export async function publicCatalogList(env: Env) {
  const { products } = await readStore(env)
  return publicProducts(products)
}

export async function adminCatalogList(env: Env) {
  const { products, updatedAt } = await readStore(env)
  return {
    updatedAt,
    products: products.map((p) => ({ ...p, imageUrl: productImageUrl(p.id, p.imageUpdated) })),
  }
}

async function requireAdmin(request: Request, env: Env) {
  const password = activePassword(await loadAuth(env.MEDIA), env.ADMIN_PASSWORD ?? "")
  if (await isAdmin(request.headers.get("cookie"), password)) return null
  return json({ error: "Sign in again." }, 401)
}

export async function saveCatalog(request: Request, env: Env) {
  const denied = await requireAdmin(request, env)
  if (denied) return denied
  if (!catalogStorageReady(env)) return json({ error: "Catalog storage is not connected yet." }, 503)
  const raw = await request.text()
  if (raw.length > 2_000_000) return json({ error: "Catalogue is too large." }, 400)
  let body: unknown
  try {
    body = JSON.parse(raw)
  } catch {
    return json({ error: "Invalid catalogue." }, 400)
  }
  const parsed = parseCatalog(body && typeof body === "object" && "products" in body ? body : { products: body })
  if ("error" in parsed) return json({ error: parsed.error }, 400)
  await writeStore(env, parsed.products)
  return json({ ok: true })
}

export async function importNotebook(request: Request, env: Env) {
  const denied = await requireAdmin(request, env)
  if (denied) return denied
  if (!catalogStorageReady(env)) return json({ error: "Catalog storage is not connected yet." }, 503)
  const force = new URL(request.url).searchParams.get("force") === "1"
  const current = await readStore(env)
  if (current.products.length && !force) {
    return json({ error: "Catalogue already has items. Add ?force=1 to replace." }, 409)
  }
  await writeStore(env, seedFromNotebook())
  return json({ ok: true, count: seedFromNotebook().length })
}

const productIdsAllowed = async (env: Env) => (await readStore(env)).products.map((p) => p.id)

export async function saveProductImage(request: Request, env: Env) {
  const denied = await requireAdmin(request, env)
  if (denied) return denied
  if (!imageStorageReady(env)) return json({ error: imageUploadOff }, 503)
  const media = env.MEDIA
  const images = env.IMAGES
  if (!media || !images) return json({ error: imageUploadOff }, 503)
  const id = new URL(request.url).searchParams.get("id") ?? ""
  const allowed = await productIdsAllowed(env)
  const type = request.headers.get("content-type")?.split(";")[0] ?? ""
  const length = Number(request.headers.get("content-length") ?? 0)
  if (length > 4 * 1024 * 1024) return json({ error: "Keep the image under 4 MB." }, 400)
  const bytes = await request.arrayBuffer()
  const error = imageError(id, type, bytes.byteLength, allowed)
  if (error) return json({ error }, 400)
  const key = productObjectKey(id)
  await images.put(key, bytes, { httpMetadata: { contentType: type } })
  const manifest = await imageManifest(env)
  const updated = Date.now()
  manifest[id] = { type, updated }
  await media.put(imageMetaKey, JSON.stringify(manifest))
  const { products } = await readStore(env)
  await writeStore(
    env,
    products.map((p) => (p.id === id ? { ...p, imageUpdated: updated } : p)),
  )
  return json({ ok: true })
}

export async function clearProductImage(request: Request, env: Env) {
  const denied = await requireAdmin(request, env)
  if (denied) return denied
  if (!imageStorageReady(env)) return json({ error: imageUploadOff }, 503)
  const media = env.MEDIA
  const images = env.IMAGES
  if (!media || !images) return json({ error: imageUploadOff }, 503)
  const id = new URL(request.url).searchParams.get("id") ?? ""
  const allowed = await productIdsAllowed(env)
  if (!allowed.includes(id)) return json({ error: "Unknown product." }, 400)
  const manifest = await imageManifest(env)
  delete manifest[id]
  await media.put(imageMetaKey, JSON.stringify(manifest))
  await images.delete(productObjectKey(id))
  const { products } = await readStore(env)
  await writeStore(
    env,
    products.map((p) => (p.id === id ? { ...p, imageUpdated: undefined } : p)),
  )
  return json({ ok: true })
}

export async function productImageFile(env: Env, id: string) {
  const { products } = await readStore(env)
  if (!products.some((p) => p.id === id)) return json({ error: "No image" }, 404)
  const manifest = await imageManifest(env)
  const meta = manifest[id]
  if (!meta) return json({ error: "No image" }, 404)
  const object = await env.IMAGES?.get(productObjectKey(id))
  if (!object) return json({ error: "No image" }, 404)
  return new Response(await object.arrayBuffer(), {
    headers: {
      "content-type": meta.type,
      "cache-control": "public, max-age=31536000, immutable",
    },
  })
}