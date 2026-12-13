import { hmacHex, safeEqual } from "./sign.js"

export async function sessionToken(password) {
  return hmacHex(password, "admin")
}

export function readCookie(header, name) {
  for (const part of (header ?? "").split(";")) {
    const trimmed = part.trim()
    const eq = trimmed.indexOf("=")
    if (eq > 0 && trimmed.slice(0, eq) === name) return trimmed.slice(eq + 1)
  }
  return ""
}

export function passwordMatches(given, expected) {
  if (!expected || typeof given !== "string" || !given) return false
  return safeEqual(given, expected)
}

export async function isAdmin(cookieHeader, password) {
  if (!password) return false
  const given = readCookie(cookieHeader, "admin")
  if (!given) return false
  return safeEqual(given, await sessionToken(password))
}

export function sessionCookie(token, maxAge, secure) {
  return `admin=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${maxAge}${secure ? "; Secure" : ""}`
}

const authKey = "admin-auth"

export function activePassword(auth, fallback) {
  return typeof auth?.password === "string" && auth.password ? auth.password : fallback || ""
}

export async function loadAuth(kv) {
  if (!kv) return {}
  try {
    const raw = await kv.get(authKey)
    if (!raw) return {}
    const data = JSON.parse(raw)
    return data && typeof data === "object" ? data : {}
  } catch {
    return {}
  }
}

export async function writeAuth(kv, auth) {
  await kv.put(authKey, JSON.stringify(auth))
}

export async function hashToken(token) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token))
  return [...new Uint8Array(buf)].map((byte) => byte.toString(16).padStart(2, "0")).join("")
}

export function freshToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(32))
  return [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("")
}

export async function beginReset(auth, now) {
  const token = freshToken()
  return { token, auth: { ...auth, resetHash: await hashToken(token), resetExp: now + 60 * 60 * 1000 } }
}

export async function finishReset(auth, token, next, now) {
  if (typeof next !== "string" || next.length < 8 || next.length > 200) return { error: "Use at least 8 characters." }
  const hash = await hashToken(typeof token === "string" ? token : "")
  const expires = typeof auth?.resetExp === "number" ? auth.resetExp : 0
  if (!auth?.resetHash || expires < now || !safeEqual(hash, auth.resetHash)) {
    return { error: "This link has expired. Email a new one." }
  }
  return { auth: { password: next, resetHash: "", resetExp: 0 } }
}
