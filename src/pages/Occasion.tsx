import { Link, useParams } from "react-router-dom"
import { occasionBySlug } from "../data/occasions.ts"
import { asGalleryItem, productsForOccasion } from "../lib/catalog-helpers.ts"
import { useSiteCatalog } from "../components/site-catalog.tsx"
import { StackedCards } from "../components/gallery/StackedCards.tsx"
import { ProductCard } from "../components/shop/ProductCard.tsx"
import { PageHeader } from "../components/ui/PageHeader.tsx"
import { Seo } from "../components/ui/Seo.tsx"

export default function Occasion() {
  const { slug = "" } = useParams()
  const { products } = useSiteCatalog()
  const occasion = occasionBySlug(slug)
  if (!occasion) {
    return (
      <>
        <Seo title="Occasion" description="That occasion isn't listed." path={`/occasions/${slug}`} />
        <div className="mx-auto max-w-6xl px-5 py-20">
          <h1 className="font-serif text-5xl">That occasion isn't listed.</h1>
          <Link to="/#occasions" className="mt-6 inline-flex underline">
            See occasions
          </Link>
        </div>
      </>
    )
  }
  const items = productsForOccasion(occasion.id, products)
  return (
    <>
      <Seo title={occasion.title} description={occasion.summary} path={`/occasions/${occasion.slug}`} />
      <PageHeader eyebrow={occasion.eyebrow} title={occasion.title} body={occasion.summary} />
      {occasion.id === "special" ? (
        <div className="mx-auto flex max-w-6xl gap-6 px-5 pb-8">
          <Link to="/special/marvel" className="underline underline-offset-4">
            Marvel Edition
          </Link>
          <Link to="/special/dc" className="underline underline-offset-4">
            DC Edition
          </Link>
        </div>
      ) : null}
      {items.length === 0 ? (
        <div className="mx-auto max-w-6xl px-5 pb-20">
          <Link to="/contact" className="bg-emerald-700 px-6 py-3 text-bg">
            Tell us the occasion
          </Link>
        </div>
      ) : occasion.id === "wedding" ? (
        <div className="pb-20">
          <StackedCards items={items.map(asGalleryItem)} />
        </div>
      ) : (
        <div className="mx-auto grid max-w-6xl gap-8 px-5 pb-20 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </>
  )
}