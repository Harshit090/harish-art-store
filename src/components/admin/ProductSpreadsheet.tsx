import { useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { categories } from "../../data/products.ts"
import type { CatalogKind, CatalogProduct, CategoryId, OccasionId, PurchaseMode, Tone } from "../../data/types.ts"
import {
  emptyAdminFilters,
  filterAdminProducts,
  shopGroupId,
  type AdminProductFilters,
} from "../../lib/catalog-filters.js"
import { shopGroups } from "../../data/shop-groups.ts"
import { ProductRowImageCell } from "./ProductRowImageCell.tsx"

const tones: Tone[] = ["tan", "sage", "band", "green"]
const occasions: OccasionId[] = ["wedding", "birthday", "festival", "celebration", "special"]
const pageSizes = [25, 50, 100] as const

function slugify(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48)
}

function groupLabel(product: CatalogProduct) {
  return shopGroups.find((g) => g.id === shopGroupId(product))?.label ?? shopGroupId(product)
}

const cellInput = "w-full min-w-0 border border-ink/15 bg-bg px-2 py-1 text-sm"
const headCell = "bg-band p-2 text-left align-bottom text-xs font-normal uppercase tracking-[0.12em] text-muted"

export function ProductSpreadsheet({
  products,
  dirty,
  onChange,
  onRemove,
  onReloadImages,
}: {
  products: CatalogProduct[]
  dirty: boolean
  onChange: (next: CatalogProduct[]) => void
  onRemove: (index: number) => void
  onReloadImages: () => void
}) {
  const [filters, setFilters] = useState<AdminProductFilters>(emptyAdminFilters)
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState<(typeof pageSizes)[number]>(25)
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})

  const filtered = useMemo(() => filterAdminProducts(products, filters), [products, filters])
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, pageCount - 1)
  const slice = filtered.slice(safePage * pageSize, safePage * pageSize + pageSize)

  function patchAt(globalIndex: number, next: CatalogProduct) {
    onChange(products.map((row, i) => (i === globalIndex ? next : row)))
  }

  function globalIndexOf(product: CatalogProduct) {
    return products.findIndex((p) => p === product)
  }

  function setFilter<K extends keyof AdminProductFilters>(key: K, value: AdminProductFilters[K]) {
    setFilters((f) => ({ ...f, [key]: value }))
    setPage(0)
  }

  function toggleCategory(product: CatalogProduct, id: CategoryId) {
    const gi = globalIndexOf(product)
    if (gi < 0) return
    const set = new Set(product.categories)
    if (set.has(id)) set.delete(id)
    else set.add(id)
    const next = [...set]
    if (!next.length) return
    patchAt(gi, { ...product, categories: next })
  }

  function toggleOccasion(product: CatalogProduct, id: OccasionId) {
    const gi = globalIndexOf(product)
    if (gi < 0) return
    const set = new Set(product.occasions)
    if (set.has(id)) set.delete(id)
    else set.add(id)
    patchAt(gi, { ...product, occasions: [...set] })
  }

  return (
    <div className="mt-6 space-y-4">
      {dirty ? <p className="text-sm text-copper">Unsaved changes — use Save catalogue before leaving.</p> : null}

      <AdminFilterToolbar filters={filters} setFilter={setFilter} />

      <p className="text-sm text-muted">
        Showing {filtered.length === 0 ? 0 : safePage * pageSize + 1}–{Math.min((safePage + 1) * pageSize, filtered.length)} of {filtered.length}{" "}
        {filtered.length !== products.length ? ` (${products.length} total)` : ""}
      </p>

      <div className="overflow-x-auto rounded-card border border-ink/10 bg-bg">
        <table className="min-w-[76rem] w-full table-fixed border-collapse text-left text-sm">
          <colgroup>
            <col className="w-10" />
            <col className="w-14" />
            <col className="w-[11rem]" />
            <col className="w-[10rem]" />
            <col className="w-[12rem]" />
            <col className="w-[4.5rem]" />
            <col className="w-[4rem]" />
            <col className="w-[3.25rem]" />
            <col className="w-[6.5rem]" />
            <col className="w-[5rem]" />
            <col className="w-[5rem]" />
            <col className="w-[5.5rem]" />
            <col className="w-[13rem]" />
            <col className="w-[4.5rem]" />
          </colgroup>
          <thead className="border-b border-ink/15">
            <tr>
              <th className={headCell} scope="col" />
              <th className={headCell} scope="col">
                Photo
              </th>
              <th className={headCell} scope="col">
                Name
              </th>
              <th className={headCell} scope="col" title="Stable slug for /shop/id and images. Do not rename after photos are saved.">
                Id slug
              </th>
              <th className={headCell} scope="col">
                Summary
              </th>
              <th className={headCell} scope="col">
                ₹
              </th>
              <th className={headCell} scope="col">
                Stock
              </th>
              <th className={headCell} scope="col">
                Pub.
              </th>
              <th className={headCell} scope="col">
                Buy
              </th>
              <th className={headCell} scope="col">
                Kind
              </th>
              <th className={headCell} scope="col">
                Tone
              </th>
              <th className={headCell} scope="col">
                Tab
              </th>
              <th className={headCell} scope="col">
                Categories
              </th>
              <th className={headCell} scope="col" />
            </tr>
          </thead>
          <tbody>
            {slice.map((product) => {
              const gi = globalIndexOf(product)
              const open = expanded[product.id || `row-${gi}`]
              const rowKey = product.id || `row-${gi}`
              const rupees = product.pricePaise != null ? String(product.pricePaise / 100) : ""
              return (
                <ProductRows
                  key={rowKey}
                  product={product}
                  open={open}
                  rupees={rupees}
                  onToggle={() => setExpanded((e) => ({ ...e, [rowKey]: !e[rowKey] }))}
                  onPatch={(next) => patchAt(gi, next)}
                  onCategory={(id) => toggleCategory(product, id)}
                  onOccasion={(id) => toggleOccasion(product, id)}
                  onRemove={() => onRemove(gi)}
                  onReloadImages={onReloadImages}
                />
              )
            })}
          </tbody>
        </table>
      </div>

      {filtered.length === 0 ? <p className="text-muted">No products match these filters.</p> : null}

      <div className="flex flex-wrap items-center gap-3 text-sm">
        <button type="button" className="bg-band px-3 py-1 disabled:opacity-40" disabled={safePage <= 0} onClick={() => setPage((p) => Math.max(0, p - 1))}>
          Previous
        </button>
        <span>
          Page {safePage + 1} / {pageCount}
        </span>
        <button type="button" className="bg-band px-3 py-1 disabled:opacity-40" disabled={safePage >= pageCount - 1} onClick={() => setPage((p) => p + 1)}>
          Next
        </button>
        <label className="flex items-center gap-2">
          Rows
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value) as (typeof pageSizes)[number])
              setPage(0)
            }}
            className="border border-ink/20 bg-bg px-2 py-1"
          >
            {pageSizes.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  )
}

function ProductRows({
  product,
  open,
  rupees,
  onToggle,
  onPatch,
  onCategory,
  onOccasion,
  onRemove,
  onReloadImages,
}: {
  product: CatalogProduct
  open: boolean
  rupees: string
  onToggle: () => void
  onPatch: (next: CatalogProduct) => void
  onCategory: (id: CategoryId) => void
  onOccasion: (id: OccasionId) => void
  onRemove: () => void
  onReloadImages: () => void
}) {
  return (
    <>
      <tr className="border-t border-ink/10 align-top even:bg-bg/40">
        <td className="p-2">
          <button type="button" aria-expanded={open} className="px-1 text-muted" onClick={onToggle}>
            {open ? "▼" : "▶"}
          </button>
        </td>
        <td className="p-2">
          <ProductRowImageCell product={product} onImageChange={onReloadImages} compact />
        </td>
        <td className="p-2">
          <input
            value={product.name}
            onChange={(e) => {
              const name = e.target.value
              const patch: CatalogProduct = { ...product, name }
              if (!product.id) patch.id = slugify(name)
              onPatch(patch)
            }}
            className={cellInput}
          />
        </td>
        <td className="p-2">
          <input value={product.id} onChange={(e) => onPatch({ ...product, id: e.target.value })} className={`${cellInput} font-mono text-xs`} />
        </td>
        <td className="p-2">
          <input
            value={product.summary}
            onChange={(e) => onPatch({ ...product, summary: e.target.value })}
            className={`${cellInput} truncate`}
            title={product.summary}
          />
        </td>
        <td className="p-2">
          <input
            type="number"
            min={0}
            step={1}
            value={rupees}
            onChange={(e) => {
              const n = Number(e.target.value)
              onPatch({ ...product, pricePaise: e.target.value === "" ? undefined : Math.round(n * 100) })
            }}
            className={cellInput}
          />
        </td>
        <td className="p-2">
          <input
            type="number"
            min={0}
            step={1}
            value={product.stockQty ?? ""}
            placeholder="—"
            onChange={(e) => {
              if (e.target.value === "") onPatch({ ...product, stockQty: undefined })
              else onPatch({ ...product, stockQty: Math.max(0, Math.floor(Number(e.target.value))) })
            }}
            className={cellInput}
          />
        </td>
        <td className="p-2 text-center">
          <input type="checkbox" checked={product.published} onChange={(e) => onPatch({ ...product, published: e.target.checked })} aria-label="Published" />
        </td>
        <td className="p-2">
          <select
            value={product.purchaseMode}
            onChange={(e) => onPatch({ ...product, purchaseMode: e.target.value as PurchaseMode })}
            className={cellInput}
          >
            <option value="whatsapp">WhatsApp</option>
            <option value="razorpay">Razorpay</option>
          </select>
        </td>
        <td className="p-2">
          <select value={product.kind} onChange={(e) => onPatch({ ...product, kind: e.target.value as CatalogKind })} className={cellInput}>
            <option value="print">print</option>
            <option value="gift">gift</option>
          </select>
        </td>
        <td className="p-2">
          <select value={product.tone} onChange={(e) => onPatch({ ...product, tone: e.target.value as Tone })} className={cellInput}>
            {tones.map((tone) => (
              <option key={tone} value={tone}>
                {tone}
              </option>
            ))}
          </select>
        </td>
        <td className="p-2 text-xs text-muted">{groupLabel(product)}</td>
        <td className="p-2">
          <div className="flex flex-wrap gap-1">
            {categories.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`px-2 py-0.5 text-xs ${product.categories.includes(item.id) ? "bg-emerald-700 text-bg" : "bg-band"}`}
                onClick={() => onCategory(item.id)}
              >
                {item.label.split(" ")[0]}
              </button>
            ))}
          </div>
        </td>
        <td className="p-2">
          <button type="button" className="text-xs underline underline-offset-2" onClick={onRemove}>
            Delete
          </button>
        </td>
      </tr>
      {open ? (
        <tr className="border-t border-ink/5 bg-band/40">
          <td colSpan={14} className="p-4">
            <div className="grid gap-4 lg:grid-cols-2">
              <label className="grid gap-1 text-sm">
                Full summary
                <textarea value={product.summary} onChange={(e) => onPatch({ ...product, summary: e.target.value })} rows={3} className="border border-ink/20 bg-bg px-3 py-2" />
              </label>
              <ProductRowImageCell product={product} onImageChange={onReloadImages} />
            </div>
            <OccasionsSection product={product} onOccasion={onOccasion} />
            {product.published && product.id ? (
              <p className="mt-3 text-sm">
                <Link to={`/shop/${product.id}`} className="underline underline-offset-4" target="_blank" rel="noreferrer">
                  View on shop
                </Link>
              </p>
            ) : null}
          </td>
        </tr>
      ) : null}
    </>
  )
}

function AdminFilterToolbar({ filters, setFilter }: { filters: AdminProductFilters; setFilter: <K extends keyof AdminProductFilters>(key: K, value: AdminProductFilters[K]) => void }) {
  return (
    <div className="flex flex-wrap items-end gap-3 rounded-card border border-ink/10 bg-band/50 p-4">
      <label className="grid min-w-[10rem] gap-1 text-xs">
        Search
        <input value={filters.q} onChange={(e) => setFilter("q", e.target.value)} placeholder="Name, id, summary" className="border border-ink/20 bg-bg px-3 py-2 text-sm" />
      </label>
      <label className="grid gap-1 text-xs">
        Category
        <select value={filters.categoryId} onChange={(e) => setFilter("categoryId", e.target.value as CategoryId | "")} className="border border-ink/20 bg-bg px-2 py-2 text-sm">
          <option value="">All</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-1 text-xs">
        Published
        <select value={filters.published} onChange={(e) => setFilter("published", e.target.value as AdminProductFilters["published"])} className="border border-ink/20 bg-bg px-2 py-2 text-sm">
          <option value="all">All</option>
          <option value="yes">Yes</option>
          <option value="no">No</option>
        </select>
      </label>
      <label className="grid gap-1 text-xs">
        Photo
        <select value={filters.image} onChange={(e) => setFilter("image", e.target.value as AdminProductFilters["image"])} className="border border-ink/20 bg-bg px-2 py-2 text-sm">
          <option value="all">All</option>
          <option value="has">Has image</option>
          <option value="missing">Missing</option>
        </select>
      </label>
      <label className="grid gap-1 text-xs">
        Price
        <select value={filters.price} onChange={(e) => setFilter("price", e.target.value as AdminProductFilters["price"])} className="border border-ink/20 bg-bg px-2 py-2 text-sm">
          <option value="all">All</option>
          <option value="has">Has price</option>
          <option value="none">No price</option>
        </select>
      </label>
      <label className="grid gap-1 text-xs">
        Min ₹
        <input
          type="number"
          min={0}
          value={filters.priceMinPaise != null ? filters.priceMinPaise / 100 : ""}
          onChange={(e) => setFilter("priceMinPaise", e.target.value === "" ? null : Math.round(Number(e.target.value) * 100))}
          className="w-20 border border-ink/20 bg-bg px-2 py-2 text-sm"
        />
      </label>
      <label className="grid gap-1 text-xs">
        Max ₹
        <input
          type="number"
          min={0}
          value={filters.priceMaxPaise != null ? filters.priceMaxPaise / 100 : ""}
          onChange={(e) => setFilter("priceMaxPaise", e.target.value === "" ? null : Math.round(Number(e.target.value) * 100))}
          className="w-20 border border-ink/20 bg-bg px-2 py-2 text-sm"
        />
      </label>
      <label className="grid gap-1 text-xs">
        Buy with
        <select value={filters.purchaseMode} onChange={(e) => setFilter("purchaseMode", e.target.value as AdminProductFilters["purchaseMode"])} className="border border-ink/20 bg-bg px-2 py-2 text-sm">
          <option value="all">All</option>
          <option value="whatsapp">WhatsApp</option>
          <option value="razorpay">Razorpay</option>
        </select>
      </label>
      <label className="grid gap-1 text-xs">
        Kind
        <select value={filters.kind} onChange={(e) => setFilter("kind", e.target.value as AdminProductFilters["kind"])} className="border border-ink/20 bg-bg px-2 py-2 text-sm">
          <option value="all">All</option>
          <option value="print">Print</option>
          <option value="gift">Gift</option>
        </select>
      </label>
      <label className="grid gap-1 text-xs">
        Stock
        <select value={filters.stock} onChange={(e) => setFilter("stock", e.target.value as AdminProductFilters["stock"])} className="border border-ink/20 bg-bg px-2 py-2 text-sm">
          <option value="all">All</option>
          <option value="in">In stock</option>
          <option value="out">Out of stock</option>
        </select>
      </label>
    </div>
  )
}

function OccasionsSection({
  product,
  onOccasion,
}: {
  product: CatalogProduct
  onOccasion: (id: OccasionId) => void
}) {
  return (
    <div className="mt-4">
      <p className="text-xs uppercase tracking-[0.18em] text-copper">Occasions</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {occasions.map((item) => (
          <button
            key={item}
            type="button"
            className={`px-3 py-1 text-sm ${product.occasions.includes(item) ? "bg-emerald-700 text-bg" : "bg-band"}`}
            onClick={() => onOccasion(item)}
          >
            {item}
          </button>
        ))}
      </div>
      {product.variants?.length ? (
        <p className="mt-3 text-sm text-muted">Variants: {product.variants.map((v) => v.label).join(", ")} (edit in notebook import for now)</p>
      ) : null}
    </div>
  )
}