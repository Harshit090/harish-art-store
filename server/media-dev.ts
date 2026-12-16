import { createReadStream, existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs"
import type { IncomingMessage, ServerResponse } from "node:http"
import { join } from "node:path"
import { activePassword, beginReset, finishReset, isAdmin, loadAuth, passwordMatches, sessionCookie, sessionToken, writeAuth } from "../functions/lib/admin.js"
import { notify } from "../functions/lib/notify.ts"
import { rateLimited } from "../functions/lib/rate-limit.ts"
import { products as seedProducts } from "../src/data/products.ts"
import type { CatalogProduct } from "../src/data/types.ts"
import { imageSlots } from "../src/data/slots.ts"
import { parseCatalog, productImageUrl, productObjectKey, publicProducts } from "../src/lib/catalog.js"
import { imageError, maxImageBytes, publicUrls } from "../src/lib/media.js"

const root = join(process.cwd(), ".media")
const manifestPath = join(root, "manifest.json")
const catalogPath = join(root, "catalog.json")
const productManifestPath = join(root, "product-manifest.json")
const files = join(root, "files")
const allowed: readonly string[] = imageSlots.map((slot) => slot.id)

type Meta = { type: string; updated: number }

function load(): Record<string, Meta> {
  if (!existsSync(manifestPath)) return {}
  try {
    const data = JSON.parse(readFileSync(manifestPath, "utf8")) as unknown
    if (!data || typeof data !== "object") return {}
    return data as Record<string, Meta>
  } catch {
    return {}
  }
}

function save(manifest: Record<string, Meta>) {
  mkdirSync(files, { recursive: true })
  writeFileSync(manifestPath, JSON.stringify(manifest))
}

function loadProductManifest(): Record<string, Meta> {
  if (!existsSync(productManifestPath)) return {}
  try {
    return JSON.parse(readFileSync(productManifestPath, "utf8")) as Record<string, Meta>
  } catch {
    return {}
  }
}

function saveProductManifest(manifest: Record<string, Meta>) {
  mkdirSync(root, { recursive: true })
  writeFileSync(productManifestPath, JSON.stringify(manifest))
}

function loadCatalog(): { updatedAt: number; products: CatalogProduct[] } {
  if (!existsSync(catalogPath)) return { updatedAt: 0, products: seedNotebook() }
  try {
    const data = JSON.parse(readFileSync(catalogPath, "utf8")) as { updatedAt?: number; products?: unknown[] }
    const parsed = parseCatalog(data)
    if ("error" in parsed) return { updatedAt: 0, products: seedNotebook() }
    const manifest = loadProductManifest()
    return {
      updatedAt: data.updatedAt ?? 0,
      products: parsed.products.map((p) => {
        const meta = manifest[p.id]
        const row = p as CatalogProduct
        return meta?.updated ? { ...row, imageUpdated: meta.updated } : row
      }),
    }
  } catch {
    return { updatedAt: 0, products: seedNotebook() }
  }
}

function saveCatalog(products: CatalogProduct[]) {
  const manifest = loadProductManifest()
  const merged = products.map((product) => {
    const meta = manifest[product.id]
    return meta?.updated ? { ...product, imageUpdated: meta.updated } : product
  })
  mkdirSync(root, { recursive: true })
  writeFileSync(catalogPath, JSON.stringify({ updatedAt: Date.now(), products: merged }))
}

function seedNotebook() {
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
      kind: (p.categories.includes("wall-art") || p.categories.includes("digital") ? "print" : "gift") as "print" | "gift",
    }))
}

function productFilePath(id: string) {
  return join(files, productObjectKey(id))
}

function devVar(name: string) {
  if (process.env[name]) return process.env[name] ?? ""
  const path = join(process.cwd(), ".dev.vars")
  if (!existsSync(path)) return ""
  for (const line of readFileSync(path, "utf8").split("\n")) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith("#")) continue
    const eq = trimmed.indexOf("=")
    if (eq > 0 && trimmed.slice(0, eq).trim() === name) {
      return trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "")
    }
  }
  return ""
}

const authFile = join(root, "auth.json")
const authStore = {
  async get() {
    if (!existsSync(authFile)) return null
    return readFileSync(authFile, "utf8")
  },
  async put(_key: string, value: string) {
    mkdirSync(root, { recursive: true })
    writeFileSync(authFile, value)
  },
}

async function currentPassword() {
  return activePassword(await loadAuth(authStore), devVar("ADMIN_PASSWORD"))
}

function send(res: ServerResponse, status: number, body: unknown, extra?: Record<string, string>) {
  res.statusCode = status
  res.setHeader("content-type", "application/json; charset=utf-8")
  res.setHeader("cache-control", "no-store")
  if (extra) for (const [key, value] of Object.entries(extra)) res.setHeader(key, value)
  res.end(JSON.stringify(body))
}

function readBody(req: IncomingMessage, max: number) {
  return new Promise<Buffer>((resolve, reject) => {
    const chunks: Buffer[] = []
    let size = 0
    req.on("data", (chunk: Buffer) => {
      size += chunk.length
      if (size > max) {
        req.destroy()
        reject(new Error("too big"))
        return
      }
      chunks.push(chunk)
    })
    req.on("end", () => resolve(Buffer.concat(chunks)))
    req.on("error", reject)
  })
}

// shortcut: this disk store is only for `npm run dev`; the live site uses Cloudflare R2
export async function handleMedia(req: IncomingMessage, res: ServerResponse) {
  const url = new URL(req.url ?? "/", "http://local")
  const path = url.pathname
  if (!path.startsWith("/api/media") && !path.startsWith("/api/admin") && !path.startsWith("/api/products") && !path.startsWith("/api/product-file")) {
    return false
  }
  const pass = await currentPassword()

  if (path === "/api/media" && req.method === "GET") {
    send(res, 200, publicUrls(load()))
    return true
  }

  const fileMatch = path.match(/^\/api\/media-file\/([^/]+)$/)
  if (fileMatch && req.method === "GET") {
    const slot = decodeURIComponent(fileMatch[1] ?? "")
    const meta = load()[slot]
    const file = join(files, slot)
    if (!meta || !allowed.includes(slot) || !existsSync(file)) {
      send(res, 404, { error: "No image" })
      return true
    }
    res.statusCode = 200
    res.setHeader("content-type", meta.type)
    res.setHeader("cache-control", "public, max-age=31536000, immutable")
    createReadStream(file).pipe(res)
    return true
  }

  if (path === "/api/admin/session" && req.method === "GET") {
    send(res, 200, { ok: await isAdmin(req.headers.cookie, pass), catalogStorage: true, imageStorage: true })
    return true
  }

  if (path === "/api/admin/login" && req.method === "POST") {
    if (!pass) {
      send(res, 503, { error: "Set ADMIN_PASSWORD in .dev.vars first." })
      return true
    }
    let given = ""
    try {
      const body = JSON.parse((await readBody(req, 2000)).toString("utf8") || "{}") as { password?: unknown }
      if (typeof body.password === "string") given = body.password
    } catch {
      send(res, 401, { error: "Wrong password." })
      return true
    }
    if (!passwordMatches(given, pass)) {
      send(res, 401, { error: "Wrong password." })
      return true
    }
    send(res, 200, { ok: true }, { "set-cookie": sessionCookie(await sessionToken(pass), 60 * 60 * 24 * 7, false) })
    return true
  }

  if (path === "/api/admin/password-link" && req.method === "POST") {
    if (rateLimited("reset:local", 3)) {
      send(res, 429, { error: "Too many tries. Wait a few minutes." })
      return true
    }
    const next = await beginReset(await loadAuth(authStore), Date.now())
    await writeAuth(authStore, next.auth)
    const link = `http://localhost:5173/admin?reset=${next.token}`
    const key = devVar("RESEND_API_KEY")
    const leadEmail = devVar("LEAD_EMAIL")
    if (!key) {
      console.info(`Password link (email not configured): ${link}`)
      send(res, 200, { ok: true, mailed: false })
      return true
    }
    if (!leadEmail) {
      send(res, 503, { error: "Owner email isn't set up yet." })
      return true
    }
    const sent = await notify(
      { RESEND_API_KEY: key, LEAD_EMAIL: leadEmail, LEAD_FROM: devVar("LEAD_FROM") },
      "Change the studio password",
      `Use this link within one hour to choose a new password:\n${link}\n\nIf you didn't ask for this, ignore it.`,
    )
    if (!sent.delivered) {
      send(res, 502, { error: "Could not send the email." })
      return true
    }
    send(res, 200, { ok: true })
    return true
  }

  if (path === "/api/admin/password" && req.method === "POST") {
    if (rateLimited("reset-save:local", 8)) {
      send(res, 429, { error: "Too many tries. Wait a few minutes." })
      return true
    }
    let token: unknown = ""
    let next = ""
    try {
      const body = JSON.parse((await readBody(req, 2000)).toString("utf8") || "{}") as { token?: unknown; password?: unknown }
      token = body.token
      if (typeof body.password === "string") next = body.password
    } catch {
      send(res, 400, { error: "This link has expired. Email a new one." })
      return true
    }
    const result = await finishReset(await loadAuth(authStore), token, next, Date.now())
    if ("error" in result) {
      send(res, 400, { error: result.error })
      return true
    }
    await writeAuth(authStore, result.auth)
    const saved = result.auth.password ?? ""
    send(res, 200, { ok: true }, { "set-cookie": sessionCookie(await sessionToken(saved), 60 * 60 * 24 * 7, false) })
    return true
  }

  if (path === "/api/admin/logout" && req.method === "POST") {
    send(res, 200, { ok: true }, { "set-cookie": sessionCookie("", 0, false) })
    return true
  }

  if (path === "/api/products" && req.method === "GET") {
    const { products } = loadCatalog()
    send(res, 200, { products: publicProducts(products) })
    return true
  }

  const productMatch = path.match(/^\/api\/products\/([^/]+)$/)
  if (productMatch && req.method === "GET") {
    const id = decodeURIComponent(productMatch[1] ?? "")
    const { products } = loadCatalog()
    const item = publicProducts(products).find((p) => p.id === id)
    if (!item) {
      send(res, 404, { error: "Not found" })
      return true
    }
    send(res, 200, item)
    return true
  }

  const productFileMatch = path.match(/^\/api\/product-file\/([^/]+)$/)
  if (productFileMatch && req.method === "GET") {
    const id = decodeURIComponent(productFileMatch[1] ?? "")
    const meta = loadProductManifest()[id]
    const file = productFilePath(id)
    if (!meta || !existsSync(file)) {
      send(res, 404, { error: "No image" })
      return true
    }
    res.statusCode = 200
    res.setHeader("content-type", meta.type)
    res.setHeader("cache-control", "public, max-age=31536000, immutable")
    createReadStream(file).pipe(res)
    return true
  }

  if (path === "/api/admin/products" && req.method === "GET") {
    const { products, updatedAt } = loadCatalog()
    send(res, 200, {
      updatedAt,
      products: products.map((p) => ({ ...p, imageUrl: productImageUrl(p.id, p.imageUpdated) })),
    })
    return true
  }

  if (path === "/api/admin/catalog" && req.method === "PUT") {
    if (!(await isAdmin(req.headers.cookie, pass))) {
      send(res, 401, { error: "Sign in again." })
      return true
    }
    let body: unknown
    try {
      body = JSON.parse((await readBody(req, 2_000_000)).toString("utf8") || "{}")
    } catch {
      send(res, 400, { error: "Invalid catalogue." })
      return true
    }
    const parsed = parseCatalog(body && typeof body === "object" && "products" in body ? body : { products: body })
    if ("error" in parsed) {
      send(res, 400, { error: parsed.error })
      return true
    }
    saveCatalog(parsed.products)
    send(res, 200, { ok: true })
    return true
  }

  if (path === "/api/admin/catalog/import-notebook" && req.method === "POST") {
    if (!(await isAdmin(req.headers.cookie, pass))) {
      send(res, 401, { error: "Sign in again." })
      return true
    }
    const force = url.searchParams.get("force") === "1"
    const current = loadCatalog()
    if (current.products.length && !force) {
      send(res, 409, { error: "Catalogue already has items. Add ?force=1 to replace." })
      return true
    }
    const seeded = seedNotebook()
    saveCatalog(seeded)
    send(res, 200, { ok: true, count: seeded.length })
    return true
  }

  if (path === "/api/admin/product-image" && (req.method === "POST" || req.method === "DELETE")) {
    if (!(await isAdmin(req.headers.cookie, pass))) {
      send(res, 401, { error: "Sign in again." })
      return true
    }
    const id = url.searchParams.get("id") ?? ""
    const { products } = loadCatalog()
    const allowedIds = products.map((p) => p.id)
    if (req.method === "DELETE") {
      if (!allowedIds.includes(id)) {
        send(res, 400, { error: "Unknown product." })
        return true
      }
      const manifest = loadProductManifest()
      delete manifest[id]
      saveProductManifest(manifest)
      const file = productFilePath(id)
      if (existsSync(file)) unlinkSync(file)
      saveCatalog(products.map((p) => (p.id === id ? { ...p, imageUpdated: undefined } : p)))
      send(res, 200, { ok: true })
      return true
    }
    const type = (Array.isArray(req.headers["content-type"]) ? req.headers["content-type"][0] : req.headers["content-type"])?.split(";")[0] ?? ""
    let body: Buffer
    try {
      body = await readBody(req, maxImageBytes)
    } catch {
      send(res, 400, { error: "Keep the image under 4 MB." })
      return true
    }
    const error = imageError(id, type, body.length, allowedIds)
    if (error) {
      send(res, 400, { error })
      return true
    }
    mkdirSync(join(files, "product"), { recursive: true })
    writeFileSync(productFilePath(id), body)
    const manifest = loadProductManifest()
    const updated = Date.now()
    manifest[id] = { type, updated }
    saveProductManifest(manifest)
    saveCatalog(products.map((p) => (p.id === id ? { ...p, imageUpdated: updated } : p)))
    send(res, 200, { ok: true })
    return true
  }

  if (path === "/api/admin/image" && (req.method === "POST" || req.method === "DELETE")) {
    if (!(await isAdmin(req.headers.cookie, pass))) {
      send(res, 401, { error: "Sign in again." })
      return true
    }
    const slot = url.searchParams.get("slot") ?? ""
    const manifest = load()
    if (req.method === "DELETE") {
      if (!allowed.includes(slot)) {
        send(res, 400, { error: "That section is not on the page." })
        return true
      }
      delete manifest[slot]
      save(manifest)
      const file = join(files, slot)
      if (existsSync(file)) unlinkSync(file)
      send(res, 200, { ok: true })
      return true
    }
    const type = (Array.isArray(req.headers["content-type"]) ? req.headers["content-type"][0] : req.headers["content-type"])?.split(";")[0] ?? ""
    let body: Buffer
    try {
      body = await readBody(req, maxImageBytes)
    } catch {
      send(res, 400, { error: "Keep the image under 4 MB." })
      return true
    }
    const error = imageError(slot, type, body.length, allowed)
    if (error) {
      send(res, 400, { error })
      return true
    }
    mkdirSync(files, { recursive: true })
    writeFileSync(join(files, slot), body)
    manifest[slot] = { type, updated: Date.now() }
    save(manifest)
    send(res, 200, { ok: true })
    return true
  }

  send(res, 404, { error: "Not found" })
  return true
}
