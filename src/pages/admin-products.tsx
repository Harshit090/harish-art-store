import { useEffect, useRef, useState } from "react"
import { categories } from "../data/products.ts"
import type { CatalogKind, CatalogProduct, CategoryId, OccasionId, PurchaseMode, Tone } from "../data/types.ts"
import { imageError } from "../lib/media.js"
import { useSiteCatalog } from "../components/site-catalog.tsx"

const tones: Tone[] = ["tan", "sage", "band", "green"]
const occasions: OccasionId[] = ["wedding", "birthday", "festival", "celebration", "special"]

async function read(res: Response) {
  try {
    return (await res.json()) as { ok?: boolean; error?: string; count?: number; products?: CatalogProduct[] }
  } catch {
    return {}
  }
}

function slugify(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48)
}

function emptyProduct(): CatalogProduct {
  return {
    id: "",
    name: "",
    summary: "Made to order at Harish Collection.",
    categories: ["wall-art"],
    occasions: [],
    purchaseMode: "whatsapp",
    tone: "tan",
    published: false,
    kind: "print",
  }
}

function ProductEditor({
  product,
  onChange,
  onRemove,
  onImage,
}: {
  product: CatalogProduct
  onChange: (next: CatalogProduct) => void
  onRemove: () => void
  onImage: () => void
}) {
  const input = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [status, setStatus] = useState("")

  async function upload() {
    if (!file || !product.id) return
    const problem = imageError(product.id, file.type, file.size, [product.id])
    if (problem) {
      setStatus(problem)
      return
    }
    setStatus("Saving…")
    const res = await fetch(`/api/admin/product-image?id=${encodeURIComponent(product.id)}`, {
      method: "POST",
      headers: { "content-type": file.type },
      body: file,
    })
    const data = await read(res)
    if (!res.ok) {
      setStatus(data.error ?? "Could not save the photo.")
      return
    }
    setStatus("Saved")
    setFile(null)
    if (input.current) input.current.value = ""
    onImage()
  }

  async function clearPhoto() {
    if (!product.id) return
    setStatus("Removing…")
    const res = await fetch(`/api/admin/product-image?id=${encodeURIComponent(product.id)}`, { method: "DELETE" })
    const data = await read(res)
    if (!res.ok) {
      setStatus(data.error ?? "Could not remove the photo.")
      return
    }
    setStatus("Removed")
    onImage()
  }

  function toggleCategory(id: CategoryId) {
    const set = new Set(product.categories)
    if (set.has(id)) set.delete(id)
    else set.add(id)
    const next = [...set]
    if (!next.length) return
    onChange({ ...product, categories: next })
  }

  function toggleOccasion(id: OccasionId) {
    const set = new Set(product.occasions)
    if (set.has(id)) set.delete(id)
    else set.add(id)
    onChange({ ...product, occasions: [...set] })
  }

  const rupees = product.pricePaise != null ? String(product.pricePaise / 100) : ""

  return (
    <div className="grid gap-4 border-t border-ink/10 py-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="grid flex-1 gap-2 sm:max-w-md">
          <label className="grid gap-1 text-sm">
            Name
            <input
              value={product.name}
              onChange={(e) => {
                const name = e.target.value
                const patch: CatalogProduct = { ...product, name }
                if (!product.id) patch.id = slugify(name)
                onChange(patch)
              }}
              className="border border-ink/20 bg-bg px-3 py-2"
            />
          </label>
          <label className="grid gap-1 text-sm">
            Id
            <input
              value={product.id}
              onChange={(e) => onChange({ ...product, id: e.target.value })}
              className="border border-ink/20 bg-bg px-3 py-2 font-mono text-sm"
            />
          </label>
          <label className="grid gap-1 text-sm">
            Summary
            <textarea
              value={product.summary}
              onChange={(e) => onChange({ ...product, summary: e.target.value })}
              rows={2}
              className="border border-ink/20 bg-bg px-3 py-2"
            />
          </label>
        </div>
        <div className="w-36 shrink-0">
          {product.imageUrl ? <img src={product.imageUrl} alt="" className="h-24 w-full object-cover" /> : <p className="text-sm text-muted">No photo</p>}
        </div>
      </div>
      <div className="flex flex-wrap gap-3 text-sm">
        <label className="grid gap-1">
          Price (₹)
          <input
            type="number"
            min={0}
            step={1}
            value={rupees}
            onChange={(e) => {
              const n = Number(e.target.value)
              onChange({ ...product, pricePaise: e.target.value === "" ? undefined : Math.round(n * 100) })
            }}
            className="w-28 border border-ink/20 bg-bg px-3 py-2"
          />
        </label>
        <label className="grid gap-1">
          Buy with
          <select
            value={product.purchaseMode}
            onChange={(e) => onChange({ ...product, purchaseMode: e.target.value as PurchaseMode })}
            className="border border-ink/20 bg-bg px-3 py-2"
          >
            <option value="whatsapp">WhatsApp</option>
            <option value="razorpay">Razorpay</option>
          </select>
        </label>
        <label className="grid gap-1">
          Kind
          <select value={product.kind} onChange={(e) => onChange({ ...product, kind: e.target.value as CatalogKind })} className="border border-ink/20 bg-bg px-3 py-2">
            <option value="print">Print</option>
            <option value="gift">Gift</option>
          </select>
        </label>
        <label className="grid gap-1">
          Tone
          <select value={product.tone} onChange={(e) => onChange({ ...product, tone: e.target.value as Tone })} className="border border-ink/20 bg-bg px-3 py-2">
            {tones.map((tone) => (
              <option key={tone} value={tone}>
                {tone}
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2 self-end pb-2">
          <input type="checkbox" checked={product.published} onChange={(e) => onChange({ ...product, published: e.target.checked })} />
          Published
        </label>
      </div>
      <div>
        <p className="text-xs uppercase tracking-[0.18em] text-copper">Categories</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {categories.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`px-3 py-1 text-sm ${product.categories.includes(item.id) ? "bg-emerald-700 text-bg" : "bg-band"}`}
              onClick={() => toggleCategory(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="text-xs uppercase tracking-[0.18em] text-copper">Occasions</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {occasions.map((item) => (
            <button
              key={item}
              type="button"
              className={`px-3 py-1 text-sm ${product.occasions.includes(item) ? "bg-emerald-700 text-bg" : "bg-band"}`}
              onClick={() => toggleOccasion(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        <button type="button" className="bg-emerald-700 px-4 py-2 text-bg disabled:opacity-40" disabled={!file || !product.id} onClick={() => void upload()}>
          Save photo
        </button>
        <button type="button" className="underline underline-offset-4 disabled:opacity-40" disabled={!product.imageUrl} onClick={() => void clearPhoto()}>
          Remove photo
        </button>
        <button type="button" className="text-sm underline underline-offset-4" onClick={onRemove}>
          Remove product
        </button>
        {status ? <span className="text-sm text-muted">{status}</span> : null}
      </div>
    </div>
  )
}

export function AdminProducts() {
  const { refresh: refreshShop } = useSiteCatalog()
  const [products, setProducts] = useState<CatalogProduct[]>([])
  const [status, setStatus] = useState("")
  const [error, setError] = useState("")

  function load() {
    fetch("/api/admin/products")
      .then(read)
      .then((data) => {
        if (data.products) setProducts(data.products)
      })
      .catch(() => {})
  }

  useEffect(() => {
    load()
  }, [])

  async function save() {
    setStatus("Saving catalogue…")
    setError("")
    const payload = products.map(({ imageUrl, ...rest }) => rest)
    const res = await fetch("/api/admin/catalog", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ products: payload }),
    })
    const data = await read(res)
    if (!res.ok) {
      setError(data.error ?? "Could not save.")
      setStatus("")
      return
    }
    setStatus("Catalogue saved.")
    load()
    refreshShop()
  }

  async function importNotebook() {
    setStatus("Importing…")
    setError("")
    const res = await fetch("/api/admin/catalog/import-notebook", { method: "POST" })
    const data = await read(res)
    if (!res.ok) {
      setError(data.error ?? "Could not import.")
      setStatus("")
      return
    }
    setStatus(`Imported ${data.count ?? ""} items.`)
    load()
    refreshShop()
  }

  return (
    <section className="mt-12">
      <h2 className="font-serif text-3xl">Products</h2>
      <p className="mt-2 max-w-xl text-muted">Set names, prices, and photos. Prints with a price can use Razorpay when keys are configured.</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" className="bg-emerald-700 px-4 py-2 text-bg" onClick={() => void save()}>
          Save catalogue
        </button>
        <button type="button" className="bg-band px-4 py-2" onClick={() => void importNotebook()}>
          Import notebook list
        </button>
        <button type="button" className="underline underline-offset-4" onClick={() => setProducts((rows) => [...rows, emptyProduct()])}>
          Add product
        </button>
      </div>
      {status ? <p className="mt-3 text-sm text-muted">{status}</p> : null}
      {error ? <p className="mt-3 text-sm">{error}</p> : null}
      {products.map((product, index) => (
        <ProductEditor
          key={`${product.id || "new"}-${index}`}
          product={product}
          onChange={(next) => setProducts((rows) => rows.map((row, i) => (i === index ? next : row)))}
          onRemove={() => setProducts((rows) => rows.filter((_, i) => i !== index))}
          onImage={load}
        />
      ))}
    </section>
  )
}