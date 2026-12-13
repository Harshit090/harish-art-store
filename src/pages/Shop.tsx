import { useSearchParams } from "react-router-dom"
import { useSiteCatalog } from "../components/site-catalog.tsx"
import { CatalogBoard, shopGroups } from "../components/shop/CatalogBoard.tsx"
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

  function select(id: string) {
    if (id === "frames") setParams({})
    else setParams({ category: id })
  }

  return (
    <>
      <Seo title="Our gifts" description="Photo frames, prints, hampers, and custom gifts from Harish Collection." path="/shop" />
      {loading ? <p className="mx-auto max-w-6xl px-5 py-12 text-muted">Loading the catalogue…</p> : null}
      {error ? <p className="mx-auto max-w-6xl px-5 py-12">{error}</p> : null}
      {!loading && !error && products.length === 0 ? (
        <p className="mx-auto max-w-6xl px-5 py-12 text-muted">
          The catalogue is empty. Studio team: sign in under Manage photos, open Products, and import the notebook list.
        </p>
      ) : null}
      {!loading && !error && products.length > 0 ? <CatalogBoard products={products} category={category} onCategory={select} /> : null}
    </>
  )
}
