import { useSearchParams } from "react-router-dom"
import { categories, products } from "../data/products.ts"
import { ProductCard } from "../components/shop/ProductCard.tsx"
import { PageHeader } from "../components/ui/PageHeader.tsx"
import { Seo } from "../components/ui/Seo.tsx"

export default function Shop() {
  const [params, setParams] = useSearchParams()
  const requested = params.get("category")
  const active = categories.some((item) => item.id === requested) ? requested : "all"
  const visible = products.filter((product) => !product.testCheckout && (active === "all" || product.categories.includes(active as (typeof categories)[number]["id"])))
  const sample = products.filter((product) => product.testCheckout)

  return (
    <>
      <Seo title="Our gifts" description="Photo frames, hampers, apparel, and custom gifts from Harish Collection." path="/shop" />
      <PageHeader eyebrow="Our gifts" title="Made for the person, not the shelf." body="Most of these are made to order. The conversation continues on WhatsApp." />
      <div className="mx-auto flex max-w-6xl flex-wrap gap-2 px-5">
        <button type="button" aria-pressed={active === "all"} className={`px-4 py-2 ${active === "all" ? "bg-emerald-700 text-bg" : "bg-band"}`} onClick={() => setParams({})}>
          All
        </button>
        {categories.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={active === item.id}
            className={`px-4 py-2 ${active === item.id ? "bg-emerald-700 text-bg" : "bg-band"}`}
            onClick={() => setParams({ category: item.id })}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
      {sample.length ? (
        <section className="mx-auto max-w-6xl px-5 pb-16">
          <h2 className="font-serif text-3xl">Test checkout</h2>
          <p className="mt-2 text-muted">A sample price so Razorpay test mode has something to charge. Not a real product.</p>
          <div className="mt-6 max-w-sm">
            {sample.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      ) : null}
    </>
  )
}
