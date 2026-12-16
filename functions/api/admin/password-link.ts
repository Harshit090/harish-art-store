import type { PagesFunction } from "../../env.ts"
import { beginReset, loadAuth, writeAuth } from "../../lib/admin.js"
import { json } from "../../lib/http.ts"
import { notify } from "../../lib/notify.ts"
import { rateLimited } from "../../lib/rate-limit.ts"

export const onRequestPost: PagesFunction = async ({ request, env }) => {
  const ip = request.headers.get("cf-connecting-ip") ?? "local"
  if (rateLimited(`reset:${ip}`, 3)) return json({ error: "Too many tries. Wait a few minutes." }, 429)
  if (!env.MEDIA) return json({ error: "Password storage isn't set up." }, 503)
  if (!env.RESEND_API_KEY) return json({ error: "Password email isn't set up yet." }, 503)
  if (!env.LEAD_EMAIL) return json({ error: "Owner email isn't set up yet." }, 503)
  const next = await beginReset(await loadAuth(env.MEDIA), Date.now())
  await writeAuth(env.MEDIA, next.auth)
  const link = `${new URL(request.url).origin}/admin?reset=${next.token}`
  const sent = await notify(
    env,
    "Change the studio password",
    `Use this link within one hour to choose a new password:\n${link}\n\nIf you didn't ask for this, ignore it.`,
  )
  if (!sent.delivered) return json({ error: "Could not send the email." }, 502)
  return json({ ok: true })
}
