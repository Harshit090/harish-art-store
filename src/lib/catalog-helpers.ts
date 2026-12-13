import type { CatalogProduct, GalleryItem, OccasionId } from "../data/types.ts"
import { interestLabel } from "./enquiry.ts"

export function asGalleryItem(product: CatalogProduct): GalleryItem {
  return {
    id: product.id,
    title: product.name,
    alt: `${interestLabel(product)}. Product photo.`,
    tone: product.tone,
    href: `/shop/${product.id}`,
  }
}

export function productsForOccasion(id: OccasionId, products: CatalogProduct[]) {
  return products.filter((p) => p.occasions.includes(id))
}

export function productsForEdition(edition: "marvel" | "dc", products: CatalogProduct[]) {
  return products.filter((p) => p.edition === edition)
}