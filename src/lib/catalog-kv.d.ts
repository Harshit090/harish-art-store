import type { CatalogProduct } from "../data/types.ts"

export function resolveCatalogProducts(
  raw: string | null | undefined,
  seed: () => CatalogProduct[],
): CatalogProduct[]