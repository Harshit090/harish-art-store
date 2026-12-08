import type { PagesFunction } from "../env.ts"
import { json } from "../lib/http.ts"
import { notify } from "../lib/notify.ts"
import { hmacHex, safeEqual } from "../lib/sign.js"

export const onRequestPost: PagesFunction = async ({ request, env }) => {
  if (!env.RAZORPAY_WEBHOOK_SECRET) return json({ error: "Webhook is not configured." }, 503)
  const raw = await request.text()
  const signature = request.headers.get("x-razorpay-signature") ?? ""
  const expected = await hmacHex(env.RAZORPAY_WEBHOOK_SECRET, raw)
  if (!safeEqual(expected, signature)) return json({ error: "Invalid signature" }, 400)

  let event: { event?: string; payload?: { payment?: { entity?: { id?: string; order_id?: string; amount?: number } } } }
  try {
    event = JSON.parse(raw)
  } catch {
    return json({ error: "Invalid payload" }, 400)
  }
  if (event.event === "payment.captured" || event.event === "order.paid") {
    const payment = event.payload?.payment?.entity
    const sent = await notify(
      env,
      "Razorpay payment captured",
      `Event ${event.event}\nOrder ${payment?.order_id ?? ""}\nPayment ${payment?.id ?? ""}\nAmount ${payment?.amount ?? ""}`,
    )
    if (env.RESEND_API_KEY && !sent.delivered) return json({ error: "Could not record payment." }, 500)
  }
  return json({ ok: true })
}
