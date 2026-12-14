import {
  cartCount,
  mergeAdd,
  parseStoredCart,
  removeLine,
  setLineQty,
  type CartLine,
  type CartLineInput,
} from "../../lib/cart.ts"
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react"

const CART_KEY = "harish-cart"
const LEGACY_COUNT_KEY = "harish-cart-count"

function readStoredLines() {
  try {
    const lines = parseStoredCart(localStorage.getItem(CART_KEY))
    if (lines.length > 0) return lines
    if (localStorage.getItem(LEGACY_COUNT_KEY)) {
      localStorage.removeItem(LEGACY_COUNT_KEY)
    }
    return []
  } catch {
    return []
  }
}

type CartContextValue = {
  lines: CartLine[]
  count: number
  open: boolean
  addLine: (line: CartLineInput) => void
  removeLine: (lineId: string) => void
  setQty: (lineId: string, qty: number) => void
  clear: () => void
  setOpen: (open: boolean) => void
  toggleOpen: () => void
}

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState(readStoredLines)
  const [open, setOpen] = useState(false)
  const count = useMemo(() => cartCount(lines), [lines])

  const addLineItem = useCallback((line: CartLineInput) => {
    if (line.qty < 1) return
    setLines((prev) => mergeAdd(prev, line))
  }, [])

  const removeLineItem = useCallback((lineId: string) => {
    setLines((prev) => removeLine(prev, lineId))
  }, [])

  const setLineQuantity = useCallback((lineId: string, qty: number) => {
    setLines((prev) => setLineQty(prev, lineId, qty))
  }, [])

  const clear = useCallback(() => {
    setLines([])
  }, [])

  const toggleOpen = useCallback(() => {
    setOpen((value) => !value)
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(lines))
      localStorage.removeItem(LEGACY_COUNT_KEY)
    } catch {
      /* storage unavailable */
    }
  }, [lines])

  const value = useMemo(
    () => ({
      lines,
      count,
      open,
      addLine: addLineItem,
      removeLine: removeLineItem,
      setQty: setLineQuantity,
      clear,
      setOpen,
      toggleOpen,
    }),
    [lines, count, open, addLineItem, removeLineItem, setLineQuantity, clear, toggleOpen],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error("useCart must be used within CartProvider")
  return ctx
}