import { Link, useParams } from "react-router-dom"
import { productsForEdition } from "../lib/catalog-helpers.ts"
import { useSiteCatalog } from "../components/site-catalog.tsx"
import { ProductCard } from "../components/shop/ProductCard.tsx"
import { PageHeader } from "../components/ui/PageHeader.tsx"
import { Seo } from "../components/ui/Seo.tsx"

const editions = {
  marvel: { title: "Marvel Edition", note: "Printed T-shirts, a hoodie, and accessories from the studio notes." },
  dc: { title: "DC Edition", note: "T-shirts, a hoodie, and accessories from the studio notes." },
} as const

export default function SpecialEdition() {
  const { edition = "" } = useParams()
  const { products } = useSiteCatalog()
  const editionKey = edition === "marvel" || edition === "dc" ? edition : null
  if (!editionKey) {
    return (
      <div className="mx-auto max-w-6xl px-5 py-20">
        <h1 className="font-serif text-5xl">That edition isn't listed.</h1>
        <Link to="/occasions/special-editions" className="mt-6 inline-flex underline">
          Special editions
        </Link>
      </div>
    )
  }
  const page = editions[editionKey]
  const items = productsForEdition(editionKey, products)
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