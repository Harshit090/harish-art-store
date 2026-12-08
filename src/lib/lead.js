import { isIndianMobile, normalizeIndianMobile } from "./validation.js"

export function parseLead(body, ctx) {
  if (!body || typeof body !== "object") return fail("Invalid enquiry")
  const phone = normalizeIndianMobile(typeof body.phone === "string" ? body.phone : "")
  if (!isIndianMobile(phone)) return fail("Enter a 10-digit Indian mobile number.")
  const occasion = typeof body.occasion === "string" ? body.occasion : ""
  if (!ctx.occasions.includes(occasion)) return fail("Choose what you're looking for.")
  if (!Array.isArray(body.interests) || body.interests.length > 8) return fail("Choose up to 8 interests.")
  const allowed = new Set(ctx.interestsFor(occasion))
  const interests = []
  for (const item of body.interests) {
    if (typeof item !== "string" || !allowed.has(item)) return fail("One of those interests isn't available.")
    interests.push(item)
  }
  const budget = typeof body.budget === "string" ? body.budget : ""
  if (budget && !ctx.budgets.includes(budget)) return fail("Choose a budget.")
  const timeline = typeof body.timeline === "string" ? body.timeline : ""
  if (timeline && !ctx.timelines.includes(timeline)) return fail("Choose when you need it.")
  const sourcePage = typeof body.sourcePage === "string" && /^\/[a-z0-9/-]*$/.test(body.sourcePage)
    ? body.sourcePage.slice(0, 80)
    : "/"
  const productId = typeof body.productId === "string" ? body.productId : ""
  const product = productId ? ctx.product(productId) : undefined
  if (productId && !product) return fail("Unknown product.")
  const variant = typeof body.variant === "string" ? body.variant : ""
  if (variant && !product?.variants?.some((entry) => entry.label === variant)) return fail("Unknown option.")
  return { ok: true, value: { phone, occasion, interests, budget, timeline, sourcePage, productId, variant } }
}

function fail(error) {
  return { ok: false, error }
}
