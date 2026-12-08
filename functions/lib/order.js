export function orderAmount(pricePaise, quantity) {
  if (!Number.isInteger(pricePaise) || pricePaise < 100) return null
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 5) return null
  return pricePaise * quantity
}
