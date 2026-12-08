import assert from "node:assert/strict"
import test from "node:test"
import { parseLead } from "./lead.js"

const ctx = {
  occasions: ["wedding", "other"],
  budgets: ["Not sure"],
  timelines: ["Flexible"],
  interestsFor: (id) => (id === "wedding" ? ["Perfumes"] : ["Photo frames"]),
  product: (id) => (id === "mug" ? { id, variants: [{ id: "m", label: "M" }] } : undefined),
}

test("accepts a tap-only enquiry", () => {
  const result = parseLead(
    {
      phone: "+91 98765 43210",
      occasion: "wedding",
      interests: ["Perfumes"],
      budget: "Not sure",
      timeline: "Flexible",
      sourcePage: "/contact",
      productId: "mug",
      variant: "M",
    },
    ctx,
  )
  assert.equal(result.ok, true)
  if (result.ok) {
    assert.equal(result.value.phone, "9876543210")
    assert.equal(result.value.variant, "M")
  }
})

test("rejects a bad phone, a forged interest, and a client-made product", () => {
  assert.equal(parseLead({ phone: "12345", occasion: "wedding", interests: [] }, ctx).ok, false)
  assert.equal(parseLead({ phone: "9876543210", occasion: "wedding", interests: ["Free money"] }, ctx).ok, false)
  assert.equal(parseLead({ phone: "9876543210", occasion: "wedding", interests: [], productId: "nope" }, ctx).ok, false)
})
