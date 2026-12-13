import type { PagesFunction } from "../../env.ts"
import { finishReset, loadAuth, sessionCookie, sessionToken, writeAuth } from "../../lib/admin.js"
import { json } from "../../lib/http.ts"
import { rateLimited } from "../../lib/rate-limit.ts"

export const onRequestPost: PagesFunction = async ({ request, env }) => {
  const ip = request.headers.get("cf-connecting-ip") ?? "local"
  if (rateLimited(`reset-save:${ip}`, 8)) return json({ error: "Too many tries. Wait a few minutes." }, 429)
  if (!env.MEDIA) return json({ error: "Password storage isn't set up." }, 503)
  const length = Number(request.headers.get("content-length") ?? 0)
  if (length > 2000) return json({ error: "Use at least 8 characters." }, 400)
  let token: unknown = ""
  let password: unknown = ""
  try {
    const body = (await request.json()) as { token?: unknown; password?: unknown }
    token = body.token
    password = body.password
  } catch {
    return json({ error: "This link has expired. Email a new one." }, 400)
  }
  const result = await finishReset(await loadAuth(env.MEDIA), token, password, Date.now())
  if ("error" in result) return json({ error: result.error }, 400)
  await writeAuth(env.MEDIA, result.auth)
  const secure = new URL(request.url).protocol === "https:"
  const saved = result.auth.password ?? ""
  return json({ ok: true }, 200, { "set-cookie": sessionCookie(await sessionToken(saved), 60 * 60 * 24 * 7, secure) })
}
