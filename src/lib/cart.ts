import type { PurchaseMode, Tone } from "../data/types.ts"

export type CartLine = {
  lineId: string
  productId: string
  name: string
  variantId?: string
  variantLabel?: string
  qty: number
  purchaseMode: PurchaseMode
  pricePaise?: number
  imageUrl?: string
  tone: Tone
  edition?: "marvel" | "dc"
}

export type CartLineInput = Omit<CartLine, "lineId">

export function cartCount(lines: CartLine[]) {
  return lines.reduce((sum, line) => sum + line.qty, 0)
}

export function cartSubtotalPaise(lines: CartLine[]) {
  return lines.reduce((sum, line) => {
    if (line.purchaseMode !== "razorpay" || line.pricePaise == null) return sum
    return sum + line.pricePaise * line.qty
  }, 0)
}

function lineKey(line: Pick<CartLine, "productId" | "variantId">) {
  return `${line.productId}::${line.variantId ?? ""}`
}

export function mergeAdd(lines: CartLine[], incoming: CartLineInput): CartLine[] {
  const key = lineKey(incoming)
  const index = lines.findIndex((line) => lineKey(line) === key)
  if (index === -1) {
    return [...lines, { ...incoming, lineId: newLineId() }]
  }
  const next = [...lines]
  const row = next[index]
  next[index] = { ...row, qty: row.qty + incoming.qty }
  return next
}

export function removeLine(lines: CartLine[], lineId: string) {
  return lines.filter((line) => line.lineId !== lineId)
}

export function setLineQty(lines: CartLine[], lineId: string, qty: number) {
  const n = Math.floor(qty)
  if (n < 1) return removeLine(lines, lineId)
  return lines.map((line) => (line.lineId === lineId ? { ...line, qty: n } : line))
}

function newLineId() {
  return crypto.randomUUID()
}

export function parseStoredCart(raw: string | null): CartLine[] {
  if (!raw) return []
  try {
    const data = JSON.parse(raw) as unknown
    if (!Array.isArray(data)) return []
    return data.filter(isCartLine)
  } catch {
    return []
  }
}

function isCartLine(value: unknown): value is CartLine {
  if (!value || typeof value !== "object") return false
  const row = value as Record<string, unknown>
  return (
    typeof row.lineId === "string" &&
    typeof row.productId === "string" &&
    typeof row.name === "string" &&
    typeof row.qty === "number" &&
    row.qty > 0 &&
    (row.purchaseMode === "razorpay" || row.purchaseMode === "whatsapp") &&
    typeof row.tone === "string"
  )
}