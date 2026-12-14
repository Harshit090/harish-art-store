import type { OccasionId } from "../../data/types.ts"
import type { ShopPriceFilter, ShopProductFilters } from "../../lib/catalog-filters.js"

const occasions: { id: OccasionId; label: string }[] = [
  { id: "wedding", label: "Wedding" },
  { id: "birthday", label: "Birthday" },
  { id: "festival", label: "Festival" },
  { id: "celebration", label: "Celebration" },
  { id: "special", label: "Special" },
]

const fieldClass =
  "w-full rounded-control border border-ink/10 bg-bg/80 px-3 py-2.5 text-sm text-ink shadow-[inset_0_1px_0_rgb(var(--bg-rgb)/0.5)] focus:border-emerald-700/40 focus:outline-none focus:ring-2 focus:ring-emerald-700/15"

export function ShopFilterFields({ filters, onChange }: { filters: ShopProductFilters; onChange: (next: ShopProductFilters) => void }) {
  function patch<K extends keyof ShopProductFilters>(key: K, value: ShopProductFilters[K]) {
    onChange({ ...filters, [key]: value })
  }

  return (
    <div className="grid gap-4">
      <label className="grid gap-1.5">
        <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted">Search gifts</span>
        <input
          value={filters.q}
          onChange={(e) => patch("q", e.target.value)}
          placeholder="Name or description"
          className={fieldClass}
        />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5">
          <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted">Occasion</span>
          <select
            value={filters.occasion}
            onChange={(e) => patch("occasion", e.target.value as OccasionId | "")}
            className={fieldClass}
          >
            <option value="">All</option>
            {occasions.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1.5">
          <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted">Price</span>
          <select value={filters.price} onChange={(e) => patch("price", e.target.value as ShopPriceFilter)} className={fieldClass}>
            <option value="all">Any</option>
            <option value="priced">Priced online</option>
            <option value="under">Under max ₹</option>
          </select>
        </label>
      </div>
      {filters.price === "under" ? (
        <label className="grid max-w-xs gap-1.5">
          <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted">Max ₹</span>
          <input
            type="number"
            min={1}
            value={filters.maxPricePaise != null ? filters.maxPricePaise / 100 : ""}
            onChange={(e) => patch("maxPricePaise", e.target.value === "" ? null : Math.round(Number(e.target.value) * 100))}
            className={fieldClass}
          />
        </label>
      ) : null}
      <div className="flex flex-col gap-3 border-t border-ink/10 pt-4 sm:flex-row sm:flex-wrap sm:gap-x-6">
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-ink/20 accent-emerald-700"
            checked={filters.inStockOnly}
            onChange={(e) => patch("inStockOnly", e.target.checked)}
          />
          In stock only
        </label>
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-ink/20 accent-emerald-700"
            checked={filters.searchAllCategories}
            onChange={(e) => patch("searchAllCategories", e.target.checked)}
          />
          Search all categories
        </label>
      </div>
    </div>
  )
}