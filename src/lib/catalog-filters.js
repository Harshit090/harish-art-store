export function shopGroupId(product) {
  if (product.categories.includes("apparel")) return "apparel"
  if (product.categories.includes("frames")) return "frames"
  if (product.kind === "print" || product.categories.includes("wall-art") || product.categories.includes("digital")) {
    return "wall-art"
  }
  return "gifts"
}

export function productInShopGroup(product, groupId) {
  return shopGroupId(product) === groupId
}

export function productHasImage(product) {
  return Boolean(product.imageUpdated || product.imageUrl)
}

export function productPricePaise(product) {
  return product.pricePaise
}

export function productInStock(product) {
  if (product.stockQty === undefined) return true
  return product.stockQty > 0
}

export function productOutOfStock(product) {
  return product.stockQty !== undefined && product.stockQty === 0
}

export function maxOrderQty(product, cartMax) {
  if (product.stockQty === undefined) return cartMax
  return Math.min(cartMax, product.stockQty)
}

function matchesSearch(product, q) {
  const needle = q.trim().toLowerCase()
  if (!needle) return true
  const hay = `${product.name} ${product.id} ${product.summary}`.toLowerCase()
  return hay.includes(needle)
}

export function emptyAdminFilters() {
  return {
    q: "",
    categoryId: "",
    published: "all",
    image: "all",
    price: "all",
    priceMinPaise: null,
    priceMaxPaise: null,
    purchaseMode: "all",
    kind: "all",
    stock: "all",
  }
}

export function filterAdminProducts(products, filters) {
  return products.filter((product) => {
    if (!matchesSearch(product, filters.q)) return false
    if (filters.categoryId && !product.categories.includes(filters.categoryId)) return false
    if (filters.published === "yes" && !product.published) return false
    if (filters.published === "no" && product.published) return false
    if (filters.image === "has" && !productHasImage(product)) return false
    if (filters.image === "missing" && productHasImage(product)) return false
    if (filters.price === "has" && product.pricePaise == null) return false
    if (filters.price === "none" && product.pricePaise != null) return false
    if (filters.priceMinPaise != null && (product.pricePaise == null || product.pricePaise < filters.priceMinPaise)) return false
    if (filters.priceMaxPaise != null && (product.pricePaise == null || product.pricePaise > filters.priceMaxPaise)) return false
    if (filters.purchaseMode !== "all" && product.purchaseMode !== filters.purchaseMode) return false
    if (filters.kind !== "all" && product.kind !== filters.kind) return false
    if (filters.stock === "in" && productOutOfStock(product)) return false
    if (filters.stock === "out" && !productOutOfStock(product)) return false
    return true
  })
}

export function emptyShopFilters() {
  return {
    q: "",
    occasion: "",
    price: "all",
    maxPricePaise: null,
    inStockOnly: false,
    searchAllCategories: false,
  }
}

export function shopFiltersActive(filters) {
  const base = emptyShopFilters()
  if (filters.q.trim()) return true
  if (filters.occasion) return true
  if (filters.price !== base.price) return true
  if (filters.maxPricePaise != null) return true
  if (filters.inStockOnly) return true
  if (filters.searchAllCategories) return true
  return false
}

export function filterShopProducts(products, filters, options) {
  return products.filter((product) => {
    if (!matchesSearch(product, filters.q)) return false
    if (options?.shopGroupId && !filters.searchAllCategories && !productInShopGroup(product, options.shopGroupId)) {
      return false
    }
    if (filters.occasion && !product.occasions.includes(filters.occasion)) return false
    if (filters.price === "priced" && product.pricePaise == null) return false
    if (filters.price === "under") {
      if (filters.maxPricePaise == null) return true
      if (product.pricePaise == null || product.pricePaise > filters.maxPricePaise) return false
    }
    if (filters.inStockOnly && productOutOfStock(product)) return false
    return true
  })
}