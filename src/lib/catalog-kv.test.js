import assert from "node:assert/strict"
import test from "node:test"
import { resolveCatalogProducts } from "./catalog-kv.js"
import { parseProduct } from "./catalog.js"

const seed = () => [{ id: "seed-a", name: "Seed", summary: "s", occasions: ["other"], categories: ["gifting"], purchaseMode: "enquiry", published: true, kind: "gift", tone: "tan" }]

test("resolveCatalogProducts falls back to seed when KV is missing or empty", () => {
  assert.equal(resolveCatalogProducts(null, seed)[0].id, "seed-a")
  assert.equal(resolveCatalogProducts("", seed)[0].id, "seed-a")
  assert.equal(resolveCatalogProducts('{"products":[]}', seed)[0].id, "seed-a")
  assert.equal(resolveCatalogProducts("not-json", seed)[0].id, "seed-a")
})

test("resolveCatalogProducts keeps saved catalogue rows", () => {
  const row = parseProduct({
    id: "saved",
    name: "Saved",
    summary: "Saved row.",
    occasions: ["celebration"],
    categories: ["frames"],
    purchaseMode: "whatsapp",
    published: true,
    kind: "gift",
    tone: "sage",
  })
  assert.ok("product" in row)
  const raw = JSON.stringify({ products: [row.product] })
  assert.equal(resolveCatalogProducts(raw, seed)[0].id, "saved")
})