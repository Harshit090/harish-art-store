import assert from "node:assert/strict"
import test from "node:test"
import { emptyShopFilters, filterAdminProducts, filterShopProducts, productOutOfStock, shopFiltersActive } from "./catalog-filters.js"

const base = {
  id: "sunset-print",
  name: "Sunset print",
  summary: "Archival print on thick stock.",
  categories: ["wall-art"],
  occasions: ["celebration"],
  purchaseMode: "whatsapp",
  published: true,
  kind: "print",
  tone: "tan",
  imageUpdated: 1,
}

test("filterAdminProducts applies published and image filters", () => {
  const rows = [
    base,
    { ...base, id: "draft", published: false, imageUpdated: undefined },
    { ...base, id: "no-photo", imageUpdated: undefined },
  ]
  const onlyPublished = filterAdminProducts(rows, {
    q: "",
    categoryId: "",
    published: "yes",
    image: "all",
    price: "all",
    priceMinPaise: null,
    priceMaxPaise: null,
    purchaseMode: "all",
    kind: "all",
    stock: "all",
  })
  assert.equal(onlyPublished.length, 2)
  const withPhoto = filterAdminProducts(rows, {
    q: "",
    categoryId: "",
    published: "all",
    image: "has",
    price: "all",
    priceMinPaise: null,
    priceMaxPaise: null,
    purchaseMode: "all",
    kind: "all",
    stock: "all",
  })
  assert.equal(withPhoto.length, 1)
})

test("filterShopProducts respects stock and price", () => {
  const rows = [
    { ...base, pricePaise: 50000 },
    { ...base, id: "gift", categories: ["gifting"], kind: "gift", stockQty: 0 },
    { ...base, id: "mto", stockQty: undefined },
  ]
  const inStock = filterShopProducts(
    rows,
    { q: "", occasion: "", price: "all", maxPricePaise: null, inStockOnly: true, searchAllCategories: false },
    { shopGroupId: "wall-art" },
  )
  assert.ok(inStock.some((p) => p.id === "sunset-print"))
  assert.ok(!inStock.some((p) => p.id === "gift"))
  const priced = filterShopProducts(
    rows,
    { q: "", occasion: "", price: "priced", maxPricePaise: null, inStockOnly: false, searchAllCategories: true },
  )
  assert.equal(priced.length, 1)
})

test("productOutOfStock only when stockQty is zero", () => {
  assert.equal(productOutOfStock({ ...base, stockQty: 0 }), true)
  assert.equal(productOutOfStock({ ...base, stockQty: 3 }), false)
  assert.equal(productOutOfStock(base), false)
})

test("shopFiltersActive detects non-default shop filters", () => {
  assert.equal(shopFiltersActive(emptyShopFilters()), false)
  assert.equal(shopFiltersActive({ ...emptyShopFilters(), q: "frame" }), true)
  assert.equal(shopFiltersActive({ ...emptyShopFilters(), inStockOnly: true }), true)
})