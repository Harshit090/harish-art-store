import { Link } from "react-router-dom"
import type { CatalogProduct } from "../../data/types.ts"
import { inr } from "../../lib/format.ts"
import { interestLabel } from "../../lib/enquiry.ts"
import { Tilt } from "../gallery/Tilt.tsx"
import { ProductImage } from "./ProductImage.tsx"

export function ProductCard({ product }: { product: CatalogProduct }) {
  return (
    <Tilt>
      <Link to={`/shop/${product.id}`} className="block">
        <ProductImage product={product} className="aspect-[4/5]" />
        <h2 className="mt-3 font-serif text-2xl text-ink">{interestLabel(product)}</h2>
        <p className="text-sm text-muted">
          {product.purchaseMode === "razorpay" && product.pricePaise ? inr(product.pricePaise) : "Made to order"}
        </p>
      </Link>
    </Tilt>
  )
}