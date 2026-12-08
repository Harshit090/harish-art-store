import type { OccasionId } from "./types.ts"

export const occasions: {
  id: OccasionId
  slug: string
  title: string
  eyebrow: string
  summary: string
  tile: "tan" | "sage" | "band"
}[] = [
  {
    id: "wedding",
    slug: "weddings",
    title: "Weddings",
    eyebrow: "For the day itself",
    summary: "Frames, scents, pillows, and mugs made around a wedding.",
    tile: "sage",
  },
  {
    id: "birthday",
    slug: "birthdays",
    title: "Birthdays",
    eyebrow: "Their name, on something they keep",
    summary: "Frames, tees, bottles, and desk gifts for a birthday.",
    tile: "tan",
  },
  {
    id: "festival",
    slug: "festivals",
    title: "Festivals",
    eyebrow: "Something to pass across the room",
    summary: "Hampers, boxes, and small custom gifts for a festival.",
    tile: "band",
  },
  {
    id: "celebration",
    slug: "celebrations",
    title: "Celebrations",
    eyebrow: "Every other reason",
    summary: "Anniversaries, baby showers, and corporate gifts. Tell us the occasion and we'll make something for it.",
    tile: "tan",
  },
  {
    id: "special",
    slug: "special-editions",
    title: "Special Editions",
    eyebrow: "From the studio notes",
    summary: "Marvel and DC lists: apparel and accessories. These names are trademarks, and nothing here should be sold until the studio confirms a licence.",
    tile: "sage",
  },
]

export function occasionBySlug(slug: string) {
  return occasions.find((item) => item.slug === slug)
}
