import type { CatalogProduct } from "../data/types.ts"

export function parseProduct(raw: unknown): { product: CatalogProduct } | { error: string }
export function parseCatalog(raw: unknown): { products: CatalogProduct[] } | { error: string }
export function productImageUrl(id: string, imageUpdated?: number): string | undefined
export function publicProducts(products: CatalogProduct[]): (CatalogProduct & { imageUrl?: string })[]
export function productObjectKey(id: string): string