import { useMemo } from "react"
import { useSearchParams } from "react-router-dom"
import { CatalogBoard } from "../components/shop/CatalogBoard.tsx"
import { ShopFilterBar } from "../components/shop/ShopFilterBar.tsx"
import { useSiteCatalog } from "../components/site-catalog.tsx"
import { shopGroups } from "../data/shop-groups.ts"
import { emptyShopFilters } from "../lib/catalog-filters.js"
import { shopFiltersFromSearchParams, writeShopSearchParams } from "../lib/shop-url-filters.ts"
import { Seo } from "../components/ui/Seo.tsx"

export default function Shop() {
  const { products, loading, error } = useSiteCatalog()
  const [params, setParams] = useSearchParams()
  const requested = params.get("category")
  const alias: Record<string, (typeof shopGroups)[number]["id"]> = {
    digital: "wall-art",
    prints: "wall-art",
    gifting: "gifts",
    drinkware: "gifts",
    desk: "gifts",
  }
  const listed = shopGroups.find((item) => item.id === requested)
  const category = listed?.id ?? (requested ? alias[requested] : undefined) ?? "frames"
  const shopFilters = useMemo(() => shopFiltersFromSearchParams(params), [params])

  function select(id: string) {
    setParams(writeShopSearchParams(id, shopFilters))
  }

  function setShopFilters(next: typeof shopFilters) {
    setParams(writeShopSearchParams(category, next))
  }

  return (
    <>
      <Seo title="Our gifts" description="Photo frames, prints, hampers, and custom gifts from Harish Collection." path="/shop" />
      {loading ? <p className="mx-auto max-w-6xl px-5 py-12 text-muted">Loading the catalogue…</p> : null}
      {error ? <p className="mx-auto max-w-6xl px-5 py-12">{error}</p> : null}
      {!loading && !error && products.length === 0 ? (
        <p className="mx-auto max-w-6xl px-5 py-12 text-muted">We&apos;re preparing the catalogue—check back soon.</p>
      ) : null}
      {!loading && !error && products.length > 0 ? (
        <CatalogBoard
          products={products}
          category={category}
          onCategory={select}
          shopFilters={shopFilters}
          onClearFilters={() => setParams(writeShopSearchParams(category, emptyShopFilters()))}
          filterBar={<ShopFilterBar filters={shopFilters} onChange={setShopFilters} />}
        />
      ) : null}
    </>
  )
}