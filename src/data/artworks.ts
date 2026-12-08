import type { Artwork } from "./types.ts"

export const artworks: Artwork[] = [
  { id: "studio", slot: "gallery-studio", title: "Store interior", alt: "Placeholder for a photograph of the Harish Collection studio", tone: "tan", category: "Studio" },
  { id: "frames", slot: "gallery-frames", title: "Photo frames", alt: "Placeholder for custom photo frames", tone: "sage", category: "Frames" },
  { id: "wedding", slot: "gallery-wedding", title: "Wedding table", alt: "Placeholder for a wedding gift arrangement", tone: "band", category: "Occasions" },
  { id: "birthday", slot: "gallery-birthday", title: "Birthday gifts", alt: "Placeholder for birthday gifts", tone: "tan", category: "Occasions" },
  { id: "festival", slot: "gallery-festival", title: "Festival hampers", alt: "Placeholder for festival hampers", tone: "sage", category: "Gifts" },
  { id: "home", slot: "gallery-home", title: "Home decor", alt: "Placeholder for home decorative items", tone: "band", category: "Home" },
  { id: "desk", slot: "gallery-desk", title: "Desk gifts", alt: "Placeholder for mugs, diaries, and desk gifts", tone: "tan", category: "Gifts" },
  { id: "wall", slot: "gallery-wall", title: "A wall of frames", alt: "Placeholder for a wide shot of frames together", tone: "green", category: "Home" },
]
