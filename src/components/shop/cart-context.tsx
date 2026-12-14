import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react"

const CART_COUNT_KEY = "harish-cart-count"

function readStoredCount() {
  try {
    const raw = localStorage.getItem(CART_COUNT_KEY)
    const n = Math.floor(Number(raw))
    return Number.isFinite(n) && n > 0 ? n : 0
  } catch {
    return 0
  }
}

type CartContextValue = {
  count: number
  add: (amount: number) => void
}

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  const [count, setCount] = useState(readStoredCount)
  const add = useCallback((amount: number) => {
    const n = Math.floor(amount)
    if (n < 1) return
    setCount((prev) => prev + n)
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(CART_COUNT_KEY, String(count))
    } catch {
      /* storage unavailable */
    }
  }, [count])

  const value = useMemo(() => ({ count, add }), [count, add])
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error("useCart must be used within CartProvider")
  return ctx
}