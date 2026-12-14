import type { OccasionId } from "../../data/types.ts"
import type { ShopPriceFilter, ShopProductFilters } from "../../lib/catalog-filters.js"

const occasions: { id: OccasionId; label: string }[] = [
  { id: "wedding", label: "Wedding" },
  { id: "birthday", label: "Birthday" },
  { id: "festival", label: "Festival" },
  { id: "celebration", label: "Celebration" },
  { id: "special", label: "Special" },
]

export function ShopFilterBar({ filters, onChange }: { filters: ShopProductFilters; onChange: (next: ShopProductFilters) => void }) {
  function patch<K extends keyof ShopProductFilters>(key: K, value: ShopProductFilters[K]) {
    onChange({ ...filters, [key]: value })
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-wrap items-end gap-3 border-b border-ink/10 px-5 pb-4 pt-4 md:px-8">
      <label className="grid min-w-[10rem] flex-1 gap-1 text-xs text-muted">
        Search gifts
        <input
          value={filters.q}
          onChange={(e) => patch("q", e.target.value)}
          placeholder="Name or description"
          className="border border-ink/15 bg-bg px-3 py-2 text-sm text-ink"
        />
      </label>
      <label className="grid gap-1 text-xs text-muted">
        Occasion
        <select
          value={filters.occasion}
          onChange={(e) => patch("occasion", e.target.value as OccasionId | "")}
          className="border border-ink/15 bg-bg px-2 py-2 text-sm text-ink"
        >
          <option value="">All</option>
          {occasions.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-1 text-xs text-muted">
        Price
        <select
          value={filters.price}
          onChange={(e) => patch("price", e.target.value as ShopPriceFilter)}
          className="border border-ink/15 bg-bg px-2 py-2 text-sm text-ink"
        >
          <option value="all">Any</option>
          <option value="priced">Priced online</option>
          <option value="under">Under max ₹</option>
        </select>
      </label>
      {filters.price === "under" ? (
        <label className="grid gap-1 text-xs text-muted">
          Max ₹
          <input
            type="number"
            min={1}
            value={filters.maxPricePaise != null ? filters.maxPricePaise / 100 : ""}
            onChange={(e) => patch("maxPricePaise", e.target.value === "" ? null : Math.round(Number(e.target.value) * 100))}
            className="w-24 border border-ink/15 bg-bg px-2 py-2 text-sm"
          />
        </label>
      ) : null}
      <label className="flex items-center gap-2 self-end pb-2 text-sm">
        <input type="checkbox" checked={filters.inStockOnly} onChange={(e) => patch("inStockOnly", e.target.checked)} />
        In stock only
      </label>
      <label className="flex items-center gap-2 self-end pb-2 text-sm">
        <input type="checkbox" checked={filters.searchAllCategories} onChange={(e) => patch("searchAllCategories", e.target.checked)} />
        Search all categories
      </label>
    </div>
  )
}