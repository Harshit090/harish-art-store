import { Link, useParams } from "react-router-dom"
import { products } from "../data/products.ts"
import { ProductCard } from "../components/shop/ProductCard.tsx"
import { PageHeader } from "../components/ui/PageHeader.tsx"
import { Seo } from "../components/ui/Seo.tsx"

const editions = {
  marvel: { title: "Marvel Edition", note: "Printed T-shirts, a hoodie, and accessories from the studio notes." },
  dc: { title: "DC Edition", note: "T-shirts, a hoodie, and accessories from the studio notes." },
} as const

export default function SpecialEdition() {
  const { edition = "" } = useParams()
  const page = edition === "marvel" || edition === "dc" ? editions[edition] : null
  if (!page) {
    return (
      <div className="mx-auto max-w-6xl px-5 py-20">
        <h1 className="font-serif text-5xl">That edition isn't listed.</h1>
        <Link to="/occasions/special-editions" className="mt-6 inline-flex underline">
          Special editions
        </Link>
      </div>
    )
  }
  const items = products.filter((product) => product.edition === edition)
  return (
    <>
      <Seo title={page.title} description={page.note} path={`/special/${edition}`} />
      <PageHeader eyebrow="Special edition" title={page.title} body={page.note} />
      <p className="mx-auto max-w-6xl px-5 text-sm text-muted">
        Marvel and DC are trademarks. No character artwork is shown here, and these products should not go on sale unless the studio has a licence.
      </p>
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </>
  )
}
