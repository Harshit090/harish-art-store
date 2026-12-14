import type { CSSProperties } from "react"
import { useCart } from "./cart-context.tsx"

const cartIconStyle = {
  "--cart-size": "44px",
  "--cart-badge-bg": "rgb(var(--emerald-500-rgb))",
  "--cart-badge-ring": "rgb(var(--bg-rgb))",
} as CSSProperties

export function CartPileIcon() {
  const { count } = useCart()

  return (
    <span className="inline-flex shrink-0 items-center align-middle">
      <cart-box-icon count={count} style={cartIconStyle} />
    </span>
  )
}