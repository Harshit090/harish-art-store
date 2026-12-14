import { maxOrderQty, productOutOfStock } from "../../src/lib/catalog-filters.js"
import { orderCatalogProduct } from "../lib/catalog.ts"
import { isIndianMobile, normalizeIndianMobile } from "../../src/lib/validation.js"
import type { PagesFunction } from "../env.ts"
import { json } from "../lib/http.ts"
import { orderAmount } from "../lib/order.js"

function field(value: unknown, max: number) {
  if (typeof value !== "string") return ""
  return value.trim().slice(0, max)
}

export const onRequestPost: PagesFunction = async ({ request, env }) => {
  if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) {
    return json({ error: "Payments are not configured yet." }, 503)
  }
  const raw = await request.text()
  if (raw.length > 4000) return json({ error: "Invalid order" }, 400)
  let body: unknown
  try {
    body = JSON.parse(raw)
  } catch {
    return json({ error: "Invalid order" }, 400)
  }
  if (!body || typeof body !== "object") return json({ error: "Invalid order" }, 400)
  const record = body as Record<string, unknown>
  const product = await orderCatalogProduct(env, typeof record.productId === "string" ? record.productId : "")
  if (!product || product.purchaseMode !== "razorpay" || product.pricePaise == null) {
    return json({ error: "This item is made to order. Continue on WhatsApp." }, 400)
  }
  if (productOutOfStock(product)) return json({ error: "This item is sold out." }, 400)
  const variantId = typeof record.variantId === "string" ? record.variantId : ""
  const variant = product.variants?.find((item) => item.id === variantId)
  if (product.variants?.length && !variant) return json({ error: "Choose a size." }, 400)

  const quantity = record.quantity == null ? 1 : record.quantity
  const qty = typeof quantity === "number" ? quantity : Number.NaN
  const cap = maxOrderQty(product, 5)
  if (!Number.isInteger(qty) || qty < 1 || qty > cap) {
    return json({ error: qty > cap && cap > 0 ? "Not enough in stock." : "Invalid quantity" }, 400)
  }
  const amount = orderAmount(product.pricePaise, qty)
  if (amount == null) return json({ error: "Invalid quantity" }, 400)

  const address = record.address
  if (!address || typeof address !== "object") return json({ error: "Add a shipping address." }, 400)
  const shipping = address as Record<string, unknown>
  const name = field(shipping.name, 80)
  const phone = normalizeIndianMobile(field(shipping.phone, 16))
  const line1 = field(shipping.line1, 120)
  const city = field(shipping.city, 60)
  const pincode = field(shipping.pincode, 6)
  if (name.length < 2 || !isIndianMobile(phone) || line1.length < 4 || city.length < 2 || !/^\d{6}$/.test(pincode)) {
    return json({ error: "Check the name, mobile, address, city, and PIN code." }, 400)
  }

  const receipt = `rcpt_${product.id}_${Date.now()}`.slice(0, 40)
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      authorization: `Basic ${btoa(`${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`)}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      amount,
      currency: "INR",
      receipt,
      notes: {
        productId: product.id,
        variant: variant?.label ?? "",
        name,
        phone,
        line1,
        city,
        pincode,
      },
    }),
  })
  if (!res.ok) return json({ error: "Could not start payment." }, 502)
  const order = (await res.json()) as { id?: string; amount?: number }
  if (!order.id || order.amount !== amount) return json({ error: "Could not start payment." }, 502)
  return json({ orderId: order.id, amount, keyId: env.RAZORPAY_KEY_ID, currency: "INR" })
}
