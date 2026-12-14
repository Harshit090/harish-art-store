import assert from "node:assert/strict"
import test from "node:test"
import { parseCatalog, parseProduct, publicProducts } from "./catalog.js"

const base = {
  id: "sunset-print",
  name: "Sunset print",
  summary: "Archival print on thick stock.",
  categories: ["wall-art"],
  occasions: ["celebration"],
  purchaseMode: "whatsapp",
  published: false,
  kind: "print",
  tone: "tan",
}

test("parseProduct accepts a valid item", () => {
  const result = parseProduct(base)
  assert.ok("product" in result)
  assert.equal(result.product.id, "sunset-print")
})

test("parseProduct rejects bad ids and razorpay without price when published", () => {
  assert.match(parseProduct({ ...base, id: "Bad Id" }).error ?? "", /id/)
  const priced = parseProduct({
    ...base,
    purchaseMode: "razorpay",
    published: true,
    pricePaise: 49900,
  })
  assert.ok("product" in priced)
  const missing = parseProduct({ ...base, purchaseMode: "razorpay", published: true })
  assert.match(missing.error ?? "", /price/i)
})

test("parseCatalog catches duplicate ids", () => {
  const result = parseCatalog({ products: [base, base] })
  assert.match(result.error ?? "", /Duplicate/)
})

test("parseProduct accepts stockQty and rejects invalid stock", () => {
  const ok = parseProduct({ ...base, stockQty: 12 })
  assert.ok("product" in ok)
  assert.equal(ok.product.stockQty, 12)
  assert.match(parseProduct({ ...base, stockQty: -1 }).error ?? "", /Stock/)
  assert.match(parseProduct({ ...base, stockQty: 1.5 }).error ?? "", /Stock/)
})

test("publicProducts only returns published rows with image urls when stamped", () => {
  const rows = publicProducts([
    { ...base, published: true, imageUpdated: 1 },
    { ...base, id: "gift-mug", published: false },
  ])
  assert.equal(rows.length, 1)
  assert.equal(rows[0].imageUrl, "/api/product-file/sunset-print?v=1")
})