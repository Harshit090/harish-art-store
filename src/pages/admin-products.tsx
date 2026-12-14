import { useEffect, useMemo, useState } from "react"
import { ProductSpreadsheet } from "../components/admin/ProductSpreadsheet.tsx"
import { useSiteCatalog } from "../components/site-catalog.tsx"
import type { CatalogProduct } from "../data/types.ts"

async function read(res: Response) {
  try {
    return (await res.json()) as { ok?: boolean; error?: string; count?: number; products?: CatalogProduct[] }
  } catch {
    return {}
  }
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

function catalogSignature(products: CatalogProduct[]) {
  return JSON.stringify(products.map(({ imageUrl, ...rest }) => rest))
}

export function AdminProducts() {
  const { refresh: refreshShop } = useSiteCatalog()
  const [products, setProducts] = useState<CatalogProduct[]>([])
  const [savedSig, setSavedSig] = useState("")
  const [status, setStatus] = useState("")
  const [error, setError] = useState("")

  function load() {
    fetch("/api/admin/products")
      .then(read)
      .then((data) => {
        if (data.products) {
          setProducts(data.products)
          setSavedSig(catalogSignature(data.products))
        }
      })
      .catch(() => {})
  }

  useEffect(() => {
    load()
  }, [])

  const dirty = useMemo(() => catalogSignature(products) !== savedSig, [products, savedSig])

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
    <section className="mt-8 pb-10">
      <h2 className="font-serif text-3xl">Products</h2>
      <p className="mt-2 max-w-xl text-muted">Spreadsheet view for the catalogue. Save when you are done editing a batch.</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" className="bg-emerald-700 px-4 py-2 text-bg disabled:opacity-50" disabled={!dirty} onClick={() => void save()}>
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
      <ProductSpreadsheet
        products={products}
        dirty={dirty}
        onChange={setProducts}
        onRemove={(index) => setProducts((rows) => rows.filter((_, i) => i !== index))}
        onReloadImages={load}
      />
    </section>
  )
}