import { Link } from "react-router-dom"
import type { Product } from "../../data/types.ts"
import { inr } from "../../lib/format.ts"
import { interestLabel } from "../../lib/enquiry.ts"
import { Tilt } from "../gallery/Tilt.tsx"
import { Placeholder } from "../ui/Placeholder.tsx"

export function ProductCard({ product }: { product: Product }) {
  return (
    <Tilt>
      <Link to={`/shop/${product.id}`} className="block">
        <Placeholder label={product.name} tone={product.tone} className="aspect-[4/5]" />
        <h2 className="mt-3 font-serif text-2xl text-ink">{interestLabel(product)}</h2>
        <p className="text-sm text-muted">
          {product.purchaseMode === "razorpay" && product.pricePaise ? inr(product.pricePaise) : "Made to order"}
        </p>
      </Link>
    </Tilt>
  )
}
