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
