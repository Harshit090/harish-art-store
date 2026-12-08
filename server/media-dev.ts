import { createReadStream, existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs"
import type { IncomingMessage, ServerResponse } from "node:http"
import { join } from "node:path"
import { isAdmin, passwordMatches, sessionCookie, sessionToken } from "../functions/lib/admin.js"
import { imageSlots } from "../src/data/slots.ts"
import { imageError, maxImageBytes, publicUrls } from "../src/lib/media.js"

const root = join(process.cwd(), ".media")
const manifestPath = join(root, "manifest.json")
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

function password() {
  if (process.env.ADMIN_PASSWORD) return process.env.ADMIN_PASSWORD
  const path = join(process.cwd(), ".dev.vars")
  if (!existsSync(path)) return ""
  for (const line of readFileSync(path, "utf8").split("\n")) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith("#")) continue
    const eq = trimmed.indexOf("=")
    if (eq > 0 && trimmed.slice(0, eq).trim() === "ADMIN_PASSWORD") {
      return trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "")
    }
  }
  return ""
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
  if (!path.startsWith("/api/media") && !path.startsWith("/api/admin")) return false
  const pass = password()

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
    send(res, 200, { ok: await isAdmin(req.headers.cookie, pass) })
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

  if (path === "/api/admin/logout" && req.method === "POST") {
    send(res, 200, { ok: true }, { "set-cookie": sessionCookie("", 0, false) })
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
