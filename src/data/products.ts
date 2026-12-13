import type { CategoryId, GalleryItem, OccasionId, Product, Variant } from "./types.ts"

export const categories: { id: CategoryId; label: string; blurb: string }[] = [
  { id: "frames", label: "Photo frames", blurb: "Wood, acrylic, and lit frames. The photograph is the piece. Finish and size are chosen with the studio." },
  { id: "wall-art", label: "Wall art", blurb: "Prints for a wall. One image, scaled for the room, with or without a frame." },
  { id: "drinkware", label: "Drinkware", blurb: "Mugs and bottles with a name or a photograph." },
  { id: "apparel", label: "Apparel", blurb: "Painted and printed clothing. Size is chosen on the piece, after you open it." },
  { id: "desk", label: "Desk and stationery", blurb: "Clocks, pads, and books for a desk." },
  { id: "gifting", label: "Gifting", blurb: "Hampers, boxes, and small charms. Price stays on the piece you open." },
  { id: "digital", label: "Digital", blurb: "Files rather than parcels. Phone and desktop are chosen on the piece." },
]

const tones = ["tan", "sage", "band", "green"] as const
const sizes: Variant[] = [
  { id: "s", label: "S" },
  { id: "m", label: "M" },
  { id: "l", label: "L" },
  { id: "xl", label: "XL" },
]

let toneIndex = 0

function slug(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
}

function item(
  name: string,
  occasions: OccasionId[],
  cats: CategoryId[],
  extra: Partial<Pick<Product, "id" | "summary" | "purchaseMode" | "pricePaise" | "edition" | "variants" | "testCheckout" | "tone">> = {},
): Product {
  const product: Product = {
    id: extra.id ?? slug(name),
    name,
    summary: extra.summary ?? `${name}. Made to order at Harish Collection — we'll confirm the details on WhatsApp.`,
    occasions,
    categories: cats,
    purchaseMode: extra.purchaseMode ?? "whatsapp",
    tone: extra.tone ?? tones[toneIndex % tones.length],
    placeholder: true,
  }
  toneIndex += 1
  if (extra.pricePaise != null) product.pricePaise = extra.pricePaise
  if (extra.edition) product.edition = extra.edition
  if (extra.variants) product.variants = extra.variants
  if (extra.testCheckout) product.testCheckout = true
  return product
}

function edition(prefix: "marvel" | "dc", rows: [string, CategoryId][]) {
  return rows.map(([name, category]) =>
    item(name, ["special"], [category], {
      id: `${prefix}-${slug(name)}`,
      edition: prefix,
      variants: category === "apparel" ? sizes : undefined,
    }),
  )
}

const accessoryRows: [string, CategoryId][] = [
  ["Keychain", "gifting"],
  ["Mouse pad", "desk"],
  ["Wallpaper", "digital"],
  ["Water bottle", "drinkware"],
  ["Mug", "drinkware"],
  ["Frame", "frames"],
]

// Festival item 13 was blank in the notes. A "T-shirt -" fragment was not a full item.
export const products: Product[] = [
  item("Detailed photo frames", ["wedding", "birthday", "festival"], ["frames"]),
  item("Customized frames", ["wedding"], ["frames"]),
  item("Wall art", ["wedding", "birthday"], ["wall-art"]),
  item("Perfumes", ["wedding"], ["gifting"]),
  item("Customized pillow", ["wedding"], ["gifting"]),
  item("Acrylic customized photo frame", ["wedding"], ["frames"]),
  item("Customized mug", ["wedding", "birthday"], ["drinkware"]),
  item("Acrylic customized photo", ["wedding"], ["frames"]),
  item("Gift items", ["birthday"], ["gifting"]),
  item("Customized mouse pad", ["birthday"], ["desk"]),
  item("Painted T-shirts", ["birthday"], ["apparel"], { variants: sizes }),
  item("Customized bottles", ["birthday", "festival"], ["drinkware"]),
  item("Customized acrylic frames", ["birthday"], ["frames"]),
  item("Customized gift box", ["festival"], ["gifting"]),
  item("Luxury gift hampers", ["festival"], ["gifting"]),
  item("Customized acrylic frame", ["festival"], ["frames"]),
  item("Customized clock", ["festival"], ["desk"]),
  item("Customized item", ["festival"], ["gifting"], {
    summary: "Festival item 6 in the notes was left unfinished. Confirm the name before selling it.",
  }),
  item("Light photo frame", ["festival"], ["frames"]),
  item("Customized pen", ["festival"], ["desk"]),
  item("Key chains", ["festival"], ["gifting"]),
  item("Calendar", ["festival"], ["desk"]),
  item("Diary", ["festival"], ["desk"]),
  ...edition("marvel", [["Printed T-shirts", "apparel"], ["Hoodie", "apparel"], ...accessoryRows]),
  ...edition("dc", [["T-shirts", "apparel"], ["Hoodie", "apparel"], ...accessoryRows]),
  item("Sample ready-made print", [], ["wall-art"], {
    id: "sample-print",
    purchaseMode: "razorpay",
    pricePaise: 49900,
    testCheckout: true,
    summary: "Placeholder with a fixed server-side price for Razorpay test mode. Remove before launch.",
  }),
]

function assertCatalogue(list: Product[]) {
  const ids = list.map((p) => p.id)
  if (new Set(ids).size !== ids.length) throw new Error("Duplicate product id")
  const expect = (occasion: OccasionId, names: string[]) => {
    const have = list.filter((p) => p.occasions.includes(occasion)).map((p) => p.name)
    for (const name of names) {
      if (!have.includes(name)) throw new Error(`Missing ${occasion}: ${name}`)
    }
  }
  expect("wedding", [
    "Detailed photo frames",
    "Customized frames",
    "Wall art",
    "Perfumes",
    "Customized pillow",
    "Acrylic customized photo frame",
    "Customized mug",
    "Acrylic customized photo",
  ])
  expect("birthday", [
    "Detailed photo frames",
    "Gift items",
    "Customized mug",
    "Customized mouse pad",
    "Wall art",
    "Painted T-shirts",
    "Customized bottles",
    "Customized acrylic frames",
  ])
  expect("festival", [
    "Detailed photo frames",
    "Customized gift box",
    "Luxury gift hampers",
    "Customized acrylic frame",
    "Customized clock",
    "Customized item",
    "Light photo frame",
    "Customized pen",
    "Key chains",
    "Calendar",
    "Diary",
    "Customized bottles",
  ])
  const joined = (edition: "marvel" | "dc") =>
    list.filter((p) => p.edition === edition).map((p) => p.name).sort().join("|")
  const marvel = ["Frame", "Hoodie", "Keychain", "Mouse pad", "Mug", "Printed T-shirts", "Wallpaper", "Water bottle"].sort().join("|")
  const dc = ["Frame", "Hoodie", "Keychain", "Mouse pad", "Mug", "T-shirts", "Wallpaper", "Water bottle"].sort().join("|")
  if (joined("marvel") !== marvel) throw new Error(`Marvel list: ${joined("marvel")}`)
  if (joined("dc") !== dc) throw new Error(`DC list: ${joined("dc")}`)
  for (const p of list) {
    if (p.purchaseMode === "razorpay" && (!Number.isInteger(p.pricePaise) || (p.pricePaise ?? 0) < 100)) {
      throw new Error(`Priced item missing paise: ${p.id}`)
    }
  }
}

assertCatalogue(products)

export function productById(id: string) {
  return products.find((p) => p.id === id)
}

export function productsForOccasion(id: OccasionId) {
  return products.filter((p) => !p.testCheckout && p.occasions.includes(id))
}

export function asGalleryItem(product: Product): GalleryItem {
  return {
    id: product.id,
    title: product.name,
    alt: `${product.name}. Placeholder image.`,
    tone: product.tone,
    href: `/shop/${product.id}`,
  }
}
