import { createHash } from "node:crypto"
import { inflateSync } from "node:zlib"
import { readFileSync, existsSync } from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"

export const root = path.resolve(import.meta.dirname, "../..")
export const tracking = path.join(root, "tracking")
export const base = process.env.TRACK_BASE || "http://127.0.0.1:8788"

export const routes = [
  ["home", "/"],
  ["gallery", "/gallery"],
  ["shop", "/shop"],
  ["product", "/shop/detailed-photo-frames"],
  ["occasion-weddings", "/occasions/weddings"],
  ["occasion-birthdays", "/occasions/birthdays"],
  ["occasion-festivals", "/occasions/festivals"],
  ["occasion-celebrations", "/occasions/celebrations"],
  ["occasion-special", "/occasions/special-editions"],
  ["special-marvel", "/special/marvel"],
  ["special-dc", "/special/dc"],
  ["about", "/about"],
  ["contact", "/contact"],
  ["policy-shipping", "/policies/shipping"],
  ["policy-returns", "/policies/returns"],
  ["policy-privacy", "/policies/privacy"],
  ["policy-terms", "/policies/terms"],
  ["confirmation", "/order/confirmation"],
  ["not-found", "/this-page-does-not-exist"],
]

export const desktopViewports = [
  [1280, 800],
  [1440, 900],
  [1920, 1080],
  [768, 1024],
  [1024, 768],
]

export const mobileViewports = [
  [360, 740],
  [390, 844],
  [430, 932],
  [844, 390],
]

export function shotName(kind, routeName, width, height) {
  return `${kind}__${routeName}__${width}x${height}.png`
}

export function sha256File(rel) {
  const abs = path.join(root, rel)
  return createHash("sha256").update(readFileSync(abs)).digest("hex")
}

export function loadRegistry() {
  return JSON.parse(readFileSync(path.join(tracking, "registry.json"), "utf8"))
}

export async function playwright() {
  const tries = ["playwright", pathToFileURL(path.join(root, "audit/node_modules/playwright/index.js")).href]
  let last
  for (const entry of tries) {
    if (entry.startsWith("file:") && !existsSync(path.join(root, "audit/node_modules/playwright/index.js"))) continue
    try {
      const mod = await import(entry)
      const resolved = mod.chromium ? mod : mod.default
      if (resolved?.chromium) return resolved
    } catch (error) {
      last = error
    }
  }
  throw new Error(
    `Playwright is not installed. Screenshot checks need it locally (npm install -D playwright). The site build and Cloudflare upload do not. ${last ? last.message : ""}`,
  )
}

function paeth(a, b, c) {
  const p = a + b - c
  const pa = Math.abs(p - a)
  const pb = Math.abs(p - b)
  const pc = Math.abs(p - c)
  if (pa <= pb && pa <= pc) return a
  if (pb <= pc) return b
  return c
}

export function decodePng(buf) {
  if (buf.readUInt32BE(0) !== 0x89504e47) throw new Error("not a png")
  let offset = 8
  let width = 0
  let height = 0
  let colorType = 6
  const parts = []
  while (offset < buf.length) {
    const len = buf.readUInt32BE(offset)
    const type = buf.toString("ascii", offset + 4, offset + 8)
    const data = buf.subarray(offset + 8, offset + 8 + len)
    if (type === "IHDR") {
      width = data.readUInt32BE(0)
      height = data.readUInt32BE(4)
      colorType = data[9]
    } else if (type === "IDAT") parts.push(data)
    else if (type === "IEND") break
    offset += 12 + len
  }
  const bpp = colorType === 6 ? 4 : colorType === 2 ? 3 : 0
  if (!bpp) throw new Error(`png color type ${colorType}`)
  const raw = inflateSync(Buffer.concat(parts))
  const stride = width * bpp
  const out = Buffer.alloc(height * stride)
  let i = 0
  for (let y = 0; y < height; y++) {
    const filter = raw[i++]
    const row = y * stride
    for (let x = 0; x < stride; x++) {
      const left = x >= bpp ? out[row + x - bpp] : 0
      const up = y > 0 ? out[row - stride + x] : 0
      const ul = y > 0 && x >= bpp ? out[row - stride + x - bpp] : 0
      const v = raw[i++]
      let value = v
      if (filter === 1) value = (v + left) & 255
      else if (filter === 2) value = (v + up) & 255
      else if (filter === 3) value = (v + ((left + up) >> 1)) & 255
      else if (filter === 4) value = (v + paeth(left, up, ul)) & 255
      out[row + x] = value
    }
  }
  return { width, height, data: out }
}

/** Pixels whose channels differ by more than 24. Ignores font antialiasing. */
export function diffRatio(a, b) {
  const left = decodePng(a)
  const right = decodePng(b)
  if (left.width !== right.width || left.height !== right.height) return 1
  let diff = 0
  const n = left.width * left.height
  const step = left.data.length / n
  for (let pixel = 0; pixel < n; pixel++) {
    const i = pixel * step
    if (
      Math.abs(left.data[i] - right.data[i]) > 24 ||
      Math.abs(left.data[i + 1] - right.data[i + 1]) > 24 ||
      Math.abs(left.data[i + 2] - right.data[i + 2]) > 24
    ) {
      diff += 1
    }
  }
  return diff / n
}

export async function settle(page) {
  await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {})
  await page.evaluate(async () => {
    if (document.fonts?.ready) await document.fonts.ready
    window.scrollTo(0, 0)
  })
  await page.waitForTimeout(200)
}

export async function domContract(page) {
  return page.evaluate(() => {
    const text = (el) => (el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 120)
    const visible = (el) => {
      if (el.closest("[inert]")) return false
      const box = el.getBoundingClientRect()
      return box.width > 0 && box.height > 0
    }
    return {
      h1: [...document.querySelectorAll("h1")].filter(visible).map(text),
      headings: [...document.querySelectorAll("h1,h2,h3")].filter(visible).map((el) => `${el.tagName}:${text(el)}`),
      buttons: [...document.querySelectorAll("button")].filter(visible).map(text),
      links: [...document.querySelectorAll("a")].filter(visible).map((el) => text(el) || el.getAttribute("aria-label") || ""),
      fields: [...document.querySelectorAll("input,textarea,select")].filter(visible).map((el) => `${el.tagName}:${el.getAttribute("name") || el.id || el.getAttribute("type") || ""}`),
      aria: [...document.querySelectorAll("[aria-label]")].filter(visible).map((el) => el.getAttribute("aria-label")),
    }
  })
}

export function contractKey(routeName, width, height) {
  return `${routeName}@${width}x${height}`
}
