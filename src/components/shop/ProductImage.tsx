import type { CatalogProduct } from "../../data/types.ts"
import { Placeholder } from "../ui/Placeholder.tsx"
import { interestLabel } from "../../lib/enquiry.ts"

export function ProductImage({
  product,
  className = "",
}: {
  product: Pick<CatalogProduct, "name" | "tone" | "edition" | "imageUrl">
  className?: string
}) {
  const label = interestLabel(product)
  if (product.imageUrl) {
    return <img src={product.imageUrl} alt={label} className={`h-full w-full object-cover ${className}`} />
  }
  return <Placeholder label={product.name} tone={product.tone} className={className} />
}