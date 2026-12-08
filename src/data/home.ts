import type { SlotId } from "./slots.ts"

export const giftBands: {
  n: string
  title: string
  body: string
  href: string
  tone: "tan" | "sage" | "band"
  slot: SlotId
}[] = [
  {
    n: "01",
    title: "Personalized gifts",
    body: "Customised photo frames, keychains, and perfumes.",
    href: "/shop?category=gifting",
    tone: "tan",
    slot: "gift-personalized",
  },
  {
    n: "02",
    title: "Home decorative items",
    body: "Wallpapers, posters, and home and lifestyle finds.",
    href: "/shop?category=wall-art",
    tone: "sage",
    slot: "gift-home",
  },
  {
    n: "03",
    title: "Occasion gifts",
    body: "Keepsakes, posters, and wallpapers for milestones.",
    href: "/shop?category=frames",
    tone: "band",
    slot: "gift-occasion",
  },
]

export const testimonials = [
  { id: "t1", quote: "Placeholder — replace with a real note from a customer.", name: "Customer" },
  { id: "t2", quote: "Placeholder — replace with a real note from a customer.", name: "Customer" },
  { id: "t3", quote: "Placeholder — replace with a real note from a customer.", name: "Customer" },
]
