import type { CatalogKind, CatalogProduct, CategoryId, OccasionId, PurchaseMode } from "../data/types.ts"

export type ShopGroupId = "frames" | "wall-art" | "gifts" | "apparel"

export function shopGroupId(product: CatalogProduct): ShopGroupId
export function productInShopGroup(product: CatalogProduct, groupId: string): boolean
export function productHasImage(product: CatalogProduct): boolean
export function productPricePaise(product: CatalogProduct): number | undefined
export function productInStock(product: CatalogProduct): boolean
export function productOutOfStock(product: CatalogProduct): boolean
export function maxOrderQty(product: CatalogProduct, cartMax: number): number

export type AdminPublishedFilter = "all" | "yes" | "no"
export type AdminImageFilter = "all" | "has" | "missing"
export type AdminPriceFilter = "all" | "has" | "none"
export type AdminStockFilter = "all" | "in" | "out"
export type AdminPurchaseFilter = "all" | PurchaseMode
export type AdminKindFilter = "all" | CatalogKind

export type AdminProductFilters = {
  q: string
  categoryId: CategoryId | ""
  published: AdminPublishedFilter
  image: AdminImageFilter
  price: AdminPriceFilter
  priceMinPaise: number | null
  priceMaxPaise: number | null
  purchaseMode: AdminPurchaseFilter
  kind: AdminKindFilter
  stock: AdminStockFilter
}

export function emptyAdminFilters(): AdminProductFilters
export function filterAdminProducts(products: CatalogProduct[], filters: AdminProductFilters): CatalogProduct[]

export type ShopPriceFilter = "all" | "priced" | "under"

export type ShopProductFilters = {
  q: string
  occasion: OccasionId | ""
  price: ShopPriceFilter
  maxPricePaise: number | null
  inStockOnly: boolean
  searchAllCategories: boolean
}

export function emptyShopFilters(): ShopProductFilters
export function shopFiltersActive(filters: ShopProductFilters): boolean
export function filterShopProducts(
  products: CatalogProduct[],
  filters: ShopProductFilters,
  options?: { shopGroupId?: string },
): CatalogProduct[]