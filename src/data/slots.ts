export const imageSlots = [
  { id: "hero", label: "Store interior", group: "Top of the page" },
  { id: "gift-personalized", label: "Personalized gifts", group: "Our gifts" },
  { id: "gift-home", label: "Home decorative items", group: "Our gifts" },
  { id: "gift-occasion", label: "Occasion gifts", group: "Our gifts" },
  { id: "story-weddings", label: "Wedding gifts", group: "Occasions" },
  { id: "story-birthdays", label: "Birthday gifts", group: "Occasions" },
  { id: "story-festivals", label: "Festival hampers", group: "Occasions" },
  { id: "story-special", label: "Special edition apparel", group: "Occasions" },
  { id: "story-finale", label: "A wall of frames", group: "Occasions" },
  { id: "step-tell", label: "A WhatsApp chat", group: "How it works" },
  { id: "step-design", label: "A design on the table", group: "How it works" },
  { id: "step-make", label: "Print and frame", group: "How it works" },
  { id: "step-deliver", label: "Packed to leave", group: "How it works" },
  { id: "ig-frames", label: "Frames", group: "Instagram" },
  { id: "ig-hampers", label: "Hampers", group: "Instagram" },
  { id: "ig-weddings", label: "Weddings", group: "Instagram" },
  { id: "ig-desk", label: "Desk gifts", group: "Instagram" },
  { id: "ig-prints", label: "Prints", group: "Instagram" },
  { id: "ig-studio", label: "The studio", group: "Instagram" },
  { id: "gallery-studio", label: "Gallery — Store interior", group: "Gallery" },
  { id: "gallery-frames", label: "Gallery — Photo frames", group: "Gallery" },
  { id: "gallery-wedding", label: "Gallery — Wedding table", group: "Gallery" },
  { id: "gallery-birthday", label: "Gallery — Birthday gifts", group: "Gallery" },
  { id: "gallery-festival", label: "Gallery — Festival hampers", group: "Gallery" },
  { id: "gallery-home", label: "Gallery — Home decor", group: "Gallery" },
  { id: "gallery-desk", label: "Gallery — Desk gifts", group: "Gallery" },
  { id: "gallery-wall", label: "Gallery — A wall of frames", group: "Gallery" },
] as const

export type SlotId = (typeof imageSlots)[number]["id"]

const ids = imageSlots.map((slot) => slot.id)
if (new Set(ids).size !== ids.length) throw new Error("Duplicate image slot")
