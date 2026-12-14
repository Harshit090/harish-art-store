import type { OccasionId } from "../data/types.ts"
import { emptyShopFilters, type ShopProductFilters } from "./catalog-filters.js"

const occasions = new Set<OccasionId>(["wedding", "birthday", "festival", "celebration", "special"])

export function shopFiltersFromSearchParams(params: URLSearchParams): ShopProductFilters {
  const price = params.get("price")
  const occasion = params.get("occasion") ?? ""
  return {
    q: params.get("q") ?? "",
    occasion: occasions.has(occasion as OccasionId) ? (occasion as OccasionId) : "",
    price: price === "priced" || price === "under" ? price : "all",
    maxPricePaise: params.get("maxPrice") ? Math.round(Number(params.get("maxPrice")) * 100) : null,
    inStockOnly: params.get("inStock") === "1",
    searchAllCategories: params.get("searchAll") === "1",
  }
}

export function writeShopSearchParams(category: string, filters: ShopProductFilters) {
  const next = new URLSearchParams()
  if (category !== "frames") next.set("category", category)
  if (filters.q.trim()) next.set("q", filters.q.trim())
  if (filters.occasion) next.set("occasion", filters.occasion)
  if (filters.price !== "all") next.set("price", filters.price)
  if (filters.price === "under" && filters.maxPricePaise != null) next.set("maxPrice", String(filters.maxPricePaise / 100))
  if (filters.inStockOnly) next.set("inStock", "1")
  if (filters.searchAllCategories) next.set("searchAll", "1")
  return next
}

export function mergeShopFilters(current: URLSearchParams, patch: Partial<ShopProductFilters>) {
  const base = shopFiltersFromSearchParams(current)
  return { ...base, ...patch }
}

export { emptyShopFilters }