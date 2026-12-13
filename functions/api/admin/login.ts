import type { PagesFunction } from "../../env.ts"
import { activePassword, loadAuth, passwordMatches, sessionCookie, sessionToken } from "../../lib/admin.js"
import { json } from "../../lib/http.ts"
import { rateLimited } from "../../lib/rate-limit.ts"

export const onRequestPost: PagesFunction = async ({ request, env }) => {
  const ip = request.headers.get("cf-connecting-ip") ?? "local"
  if (rateLimited(`admin:${ip}`, 8)) return json({ error: "Too many tries. Wait a few minutes." }, 429)
  const password = activePassword(await loadAuth(env.MEDIA), env.ADMIN_PASSWORD ?? "")
  if (!password) return json({ error: "Set ADMIN_PASSWORD before using this page." }, 503)
  const length = Number(request.headers.get("content-length") ?? 0)
  if (length > 2000) return json({ error: "Wrong password." }, 401)
  let given = ""
  try {
    const body = (await request.json()) as { password?: unknown }
    if (typeof body.password === "string") given = body.password
  } catch {
    return json({ error: "Wrong password." }, 401)
  }
  if (!passwordMatches(given, password)) return json({ error: "Wrong password." }, 401)
  const secure = new URL(request.url).protocol === "https:"
  return json({ ok: true }, 200, { "set-cookie": sessionCookie(await sessionToken(password), 60 * 60 * 24 * 7, secure) })
}
