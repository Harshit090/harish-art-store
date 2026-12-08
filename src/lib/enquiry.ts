import { categories, products } from "../data/products.ts"
import type { Product } from "../data/types.ts"

export const enquiryOccasions = [
  { id: "wedding", label: "Wedding" },
  { id: "birthday", label: "Birthday" },
  { id: "festival", label: "Festival" },
  { id: "special", label: "Special Edition" },
  { id: "wall-art", label: "Wall Art" },
  { id: "other", label: "Something else" },
] as const

export type EnquiryOccasionId = (typeof enquiryOccasions)[number]["id"]

export const budgets = ["Under ₹1,000", "₹1,000–3,000", "₹3,000 and above", "Not sure"] as const
export const timelines = ["This week", "This month", "Flexible"] as const

export function occasionLabel(id: string) {
  return enquiryOccasions.find((item) => item.id === id)?.label ?? id
}

export function isEnquiryOccasion(id: string): id is EnquiryOccasionId {
  return enquiryOccasions.some((item) => item.id === id)
}

export function interestLabel(product: Pick<Product, "name" | "edition">) {
  if (product.edition === "marvel") return `Marvel — ${product.name}`
  if (product.edition === "dc") return `DC — ${product.name}`
  return product.name
}

export function interestsFor(occasion: string) {
  if (occasion === "other") return categories.map((item) => item.label)
  if (occasion === "wall-art") {
    return products
      .filter((p) => !p.testCheckout && (p.categories.includes("wall-art") || p.categories.includes("digital")))
      .map(interestLabel)
  }
  if (occasion === "special") return products.filter((p) => p.edition).map(interestLabel)
  return products.filter((p) => !p.testCheckout && p.occasions.includes(occasion as Product["occasions"][number])).map(interestLabel)
}

for (const occasion of enquiryOccasions) {
  const list = interestsFor(occasion.id)
  if (new Set(list).size !== list.length) throw new Error(`Duplicate interests for ${occasion.id}`)
}
