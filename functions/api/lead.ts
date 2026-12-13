import { budgets, enquiryOccasions, interestsFor, occasionLabel, timelines } from "../../src/lib/enquiry.ts"
import { readStore } from "../lib/catalog.ts"
import { parseLead } from "../../src/lib/lead.js"
import { enquiryText } from "../../src/lib/whatsapp.ts"
import type { PagesFunction } from "../env.ts"
import { json } from "../lib/http.ts"
import { notify } from "../lib/notify.ts"
import { rateLimited } from "../lib/rate-limit.ts"

async function turnstileOk(secret: string | undefined, token: unknown, ip: string) {
  // shortcut: with no secret the check is skipped, set TURNSTILE_SECRET before launch
  if (!secret) return true
  if (typeof token !== "string" || token.length < 10) return false
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ secret, response: token, remoteip: ip }),
  })
  const data = (await res.json()) as { success?: boolean }
  return data.success === true
}

export const onRequestPost: PagesFunction = async ({ request, env }) => {
  const ip = request.headers.get("cf-connecting-ip") ?? "local"
  if (rateLimited(ip)) return json({ error: "Too many enquiries. Try again shortly." }, 429)

  const raw = await request.text()
  if (raw.length > 4000) return json({ error: "Invalid enquiry" }, 400)
  let body: unknown
  try {
    body = JSON.parse(raw)
  } catch {
    return json({ error: "Invalid enquiry" }, 400)
  }
  const token = body && typeof body === "object" && "token" in body ? body.token : undefined
  if (!(await turnstileOk(env.TURNSTILE_SECRET, token, ip))) return json({ error: "Spam check failed." }, 400)

  const { products } = await readStore(env)
  const parsed = parseLead(body, {
    occasions: enquiryOccasions.map((item) => item.id),
    budgets: [...budgets],
    timelines: [...timelines],
    interestsFor: (occasion) => interestsFor(occasion, products),
    product: (id) => {
      const product = products.find((item) => item.id === id && item.published)
      return product ? { id: product.id, variants: product.variants } : undefined
    },
  })
  if (!parsed.ok) return json({ error: parsed.error }, 400)

  const lead = parsed.value
  const text = [
    enquiryText({ ...lead, occasion: occasionLabel(lead.occasion) }),
    lead.productId ? `Product: ${products.find((item) => item.id === lead.productId)?.name ?? lead.productId}` : "",
    `Page: ${lead.sourcePage}`,
    `At: ${new Date().toISOString()}`,
  ]
    .filter((line) => line.length > 0)
    .join("\n")

  const sent = await notify(env, "New gift enquiry", text)
  if (env.RESEND_API_KEY && !sent.delivered) return json({ error: "We couldn't save this enquiry. Try again." }, 502)
  return json({ ok: true, delivered: sent.delivered })
}
