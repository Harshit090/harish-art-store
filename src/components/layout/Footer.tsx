import { Link } from "react-router-dom"
import { policies } from "../../data/policies.ts"
import { site } from "../../data/site.ts"

export function Footer() {
  return (
    <footer className="bg-emerald-900 px-5 pb-[calc(3.5rem+env(safe-area-inset-bottom,0px))] pt-14 pr-20 text-bg sm:pr-24">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-serif text-3xl">
            {site.collection}
            <span className="text-copper">.</span>
          </p>
          <p className="mt-2 text-bg/80">Thoughtful gifts for every moment</p>
        </div>
        <div className="flex flex-col gap-3 text-sm max-md:gap-4">
          <Link to="/contact" className="underline underline-offset-4 max-md:inline-flex max-md:min-h-11 max-md:items-center">
            Ask about a gift
          </Link>
          <Link to="/gallery" className="max-md:inline-flex max-md:min-h-11 max-md:items-center">Gallery</Link>
          <Link to="/about" className="max-md:inline-flex max-md:min-h-11 max-md:items-center">About</Link>
          <Link to="/admin" className="max-md:inline-flex max-md:min-h-11 max-md:items-center">Manage photos</Link>
          <div className="flex flex-wrap gap-x-4 gap-y-2 max-md:gap-3">
            {policies.map((policy) => (
              <Link key={policy.slug} to={`/policies/${policy.slug}`} className="max-md:inline-flex max-md:min-h-11 max-md:min-w-11 max-md:items-center">
                {policy.title}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
