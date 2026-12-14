import type { CatalogProduct } from "../../data/types.ts"
import { Placeholder } from "../ui/Placeholder.tsx"
import { interestLabel } from "../../lib/enquiry.ts"

function thumbLabel(label: string) {
  const words = label.trim().split(/\s+/).filter(Boolean)
  if (words.length <= 2) return label
  return words.slice(0, 2).join(" ")
}

export function ProductImage({
  product,
  className = "",
  variant = "default",
}: {
  product: Pick<CatalogProduct, "name" | "tone" | "edition" | "imageUrl">
  className?: string
  variant?: "default" | "thumb"
}) {
  const label = interestLabel(product)
  const frame = variant === "thumb" ? `rounded-media ${className}` : className
  if (product.imageUrl) {
    return <img src={product.imageUrl} alt={label} className={`h-full w-full object-cover ${frame}`} />
  }
  return (
    <Placeholder
      label={variant === "thumb" ? thumbLabel(label) : product.name}
      tone={product.tone}
      className={frame}
      variant={variant}
    />
  )
}