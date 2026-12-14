import type { HTMLAttributes } from "react"

export interface CartBoxIconElement extends HTMLElement {
  count: number
  increment: (by?: number) => void
  decrement: (by?: number) => void
  reset: () => void
  bump: () => void
}

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "cart-box-icon": HTMLAttributes<CartBoxIconElement> & { count?: number | string }
    }
  }
}

export {}