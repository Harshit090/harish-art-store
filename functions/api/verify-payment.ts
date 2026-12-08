import type { PagesFunction } from "../env.ts"
import { hmacHex, safeEqual } from "../lib/sign.js"
import { json } from "../lib/http.ts"
import { notify } from "../lib/notify.ts"

export const onRequestPost: PagesFunction = async ({ request, env }) => {
  if (!env.RAZORPAY_KEY_SECRET) return json({ error: "Payments are not configured yet." }, 503)
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return json({ error: "Invalid payment" }, 400)
  }
  if (!body || typeof body !== "object") return json({ error: "Invalid payment" }, 400)
  const record = body as Record<string, unknown>
  const orderId = typeof record.razorpay_order_id === "string" ? record.razorpay_order_id : ""
  const paymentId = typeof record.razorpay_payment_id === "string" ? record.razorpay_payment_id : ""
  const signature = typeof record.razorpay_signature === "string" ? record.razorpay_signature : ""
  if (!orderId || !paymentId || !signature) return json({ error: "Invalid payment" }, 400)

  const expected = await hmacHex(env.RAZORPAY_KEY_SECRET, `${orderId}|${paymentId}`)
  if (!safeEqual(expected, signature)) return json({ error: "Payment could not be verified." }, 400)

  // shortcut: checkout and the webhook can both email, D1 can make this once-only
  await notify(env, "Payment received", `Order ${orderId}\nPayment ${paymentId}`)
  return json({ ok: true, orderId })
}
