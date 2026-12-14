import type { SlotId } from "./slots.ts"

export type Tone = "tan" | "sage" | "band" | "green"

export type OccasionId = "wedding" | "birthday" | "festival" | "celebration" | "special"

export type CategoryId =
  | "frames"
  | "wall-art"
  | "drinkware"
  | "apparel"
  | "desk"
  | "gifting"
  | "digital"

export type PurchaseMode = "razorpay" | "whatsapp"

export type Variant = { id: string; label: string }

export type Product = {
  id: string
  name: string
  summary: string
  occasions: OccasionId[]
  categories: CategoryId[]
  purchaseMode: PurchaseMode
  pricePaise?: number
  tone: Tone
  placeholder: true
  edition?: "marvel" | "dc"
  variants?: Variant[]
  testCheckout?: true
}

export type CatalogKind = "print" | "gift"

export type CatalogProduct = {
  id: string
  name: string
  summary: string
  occasions: OccasionId[]
  categories: CategoryId[]
  purchaseMode: PurchaseMode
  pricePaise?: number
  tone: Tone
  edition?: "marvel" | "dc"
  variants?: Variant[]
  published: boolean
  kind: CatalogKind
  stockQty?: number
  imageUpdated?: number
  imageUrl?: string
}

export type Artwork = {
  id: string
  title: string
  alt: string
  tone: Tone
  category: string
  slot: SlotId
}

export type Scene = {
  id: string
  imageLabel: string
  alt: string
  tone: Tone
  eyebrow: string
  title: string
  body: string
  cta?: { href: string; label: string }
  finale?: boolean
  slot: SlotId
}

export type GalleryItem = {
  id: string
  title: string
  alt: string
  tone: Tone
  href?: string
  slot?: SlotId
}
