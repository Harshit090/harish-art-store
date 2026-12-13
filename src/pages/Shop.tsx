import { useSearchParams } from "react-router-dom"
import { categories } from "../data/products.ts"
import { useSiteCatalog } from "../components/site-catalog.tsx"
import { ProductCard } from "../components/shop/ProductCard.tsx"
import { PageHeader } from "../components/ui/PageHeader.tsx"
import { Seo } from "../components/ui/Seo.tsx"

export default function Shop() {
  const { products, loading, error } = useSiteCatalog()
  const [params, setParams] = useSearchParams()
  const requested = params.get("category")
  const printsOnly = requested === "prints"
  const active = printsOnly
    ? "prints"
    : categories.some((item) => item.id === requested)
      ? requested
      : "all"

  const visible = products.filter((product) => {
    if (printsOnly) return product.kind === "print"
    if (active === "all") return true
    return product.categories.includes(active as (typeof categories)[number]["id"])
  })

  function select(next: string) {
    if (next === "all") setParams({})
    else if (next === "prints") setParams({ category: "prints" })
    else setParams({ category: next })
  }

  return (
    <>
      <Seo title="Our gifts" description="Photo frames, prints, hampers, and custom gifts from Harish Collection." path="/shop" />
      <PageHeader
        eyebrow="Our gifts"
        title="Made for the person, not the shelf."
        body="Prints show a price when they're ready to buy. Everything else is made to order on WhatsApp."
      />
      <div className="mx-auto flex max-w-6xl flex-wrap gap-2 px-5">
        <button type="button" aria-pressed={active === "all"} className={`px-4 py-2 ${active === "all" ? "bg-emerald-700 text-bg" : "bg-band"}`} onClick={() => select("all")}>
          All
        </button>
        <button type="button" aria-pressed={active === "prints"} className={`px-4 py-2 ${active === "prints" ? "bg-emerald-700 text-bg" : "bg-band"}`} onClick={() => select("prints")}>
          Prints
        </button>
        {categories.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={active === item.id}
            className={`px-4 py-2 ${active === item.id ? "bg-emerald-700 text-bg" : "bg-band"}`}
            onClick={() => select(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      {loading ? <p className="mx-auto max-w-6xl px-5 py-12 text-muted">Loading the catalogue…</p> : null}
      {error ? <p className="mx-auto max-w-6xl px-5 py-12">{error}</p> : null}
      {!loading && !error && visible.length === 0 ? (
        <p className="mx-auto max-w-6xl px-5 py-12 text-muted">
          The catalogue is empty. Studio team: sign in under Manage photos, open Products, and import the notebook list.
        </p>
      ) : null}
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </>
  )
}