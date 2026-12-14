const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const categories = new Set(["frames", "wall-art", "drinkware", "apparel", "desk", "gifting", "digital"])
const occasions = new Set(["wedding", "birthday", "festival", "celebration", "special"])
const tones = new Set(["tan", "sage", "band", "green"])
const maxItems = 200

function text(value, max) {
  if (typeof value !== "string") return ""
  return value.trim().slice(0, max)
}

function variants(raw) {
  if (!Array.isArray(raw)) return undefined
  const out = []
  for (const item of raw) {
    if (!item || typeof item !== "object") continue
    const id = text(item.id, 24)
    const label = text(item.label, 40)
    if (!id || !label) continue
    out.push({ id, label })
  }
  return out.length ? out : undefined
}

export function parseProduct(raw) {
  if (!raw || typeof raw !== "object") return { error: "Invalid item." }
  const id = text(raw.id, 64)
  const name = text(raw.name, 120)
  const summary = text(raw.summary, 500)
  if (!slug.test(id)) return { error: "Use a simple id like sunset-print." }
  if (name.length < 2) return { error: "Add a name." }
  if (summary.length < 4) return { error: "Add a short summary." }

  const cats = Array.isArray(raw.categories) ? raw.categories.filter((c) => typeof c === "string" && categories.has(c)) : []
  if (!cats.length) return { error: "Pick at least one category." }

  const occ = Array.isArray(raw.occasions) ? raw.occasions.filter((o) => typeof o === "string" && occasions.has(o)) : []

  const kind = raw.kind === "print" ? "print" : "gift"
  const purchaseMode = raw.purchaseMode === "razorpay" ? "razorpay" : "whatsapp"
  const published = raw.published === true
  const tone = tones.has(raw.tone) ? raw.tone : "tan"
  const edition = raw.edition === "marvel" || raw.edition === "dc" ? raw.edition : undefined

  let pricePaise
  if (raw.pricePaise != null) {
    if (!Number.isInteger(raw.pricePaise) || raw.pricePaise < 100) return { error: "Price must be at least ₹1." }
    pricePaise = raw.pricePaise
  }

  if (purchaseMode === "razorpay" && published && pricePaise == null) {
    return { error: "Published Razorpay items need a price." }
  }

  const imageUpdated = Number.isInteger(raw.imageUpdated) && raw.imageUpdated > 0 ? raw.imageUpdated : undefined

  let stockQty
  if (raw.stockQty != null && raw.stockQty !== "") {
    if (!Number.isInteger(raw.stockQty) || raw.stockQty < 0 || raw.stockQty > 99999) {
      return { error: "Stock must be a whole number from 0 to 99999." }
    }
    stockQty = raw.stockQty
  }

  return {
    product: {
      id,
      name,
      summary,
      categories: cats,
      occasions: occ,
      purchaseMode,
      pricePaise,
      variants: variants(raw.variants),
      published,
      kind,
      tone,
      edition,
      imageUpdated,
      ...(stockQty !== undefined ? { stockQty } : {}),
    },
  }
}

export function parseCatalog(raw) {
  if (!raw || typeof raw !== "object") return { error: "Invalid catalogue." }
  const list = Array.isArray(raw.products) ? raw.products : Array.isArray(raw) ? raw : null
  if (!list) return { error: "Invalid catalogue." }
  if (list.length > maxItems) return { error: `Keep the list under ${maxItems} items.` }
  const products = []
  const seen = new Set()
  for (const item of list) {
    const parsed = parseProduct(item)
    if ("error" in parsed) return parsed
    if (seen.has(parsed.product.id)) return { error: `Duplicate id: ${parsed.product.id}` }
    seen.add(parsed.product.id)
    products.push(parsed.product)
  }
  return { products }
}

export function productImageUrl(id, imageUpdated) {
  if (!imageUpdated) return undefined
  return `/api/product-file/${encodeURIComponent(id)}?v=${imageUpdated}`
}

export function publicProducts(products) {
  return products
    .filter((p) => p.published)
    .map((p) => ({
      ...p,
      imageUrl: productImageUrl(p.id, p.imageUpdated),
    }))
}

export function productObjectKey(id) {
  return `product/${id}`
}