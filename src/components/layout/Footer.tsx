import { Link } from "react-router-dom"
import { policies } from "../../data/policies.ts"
import { site } from "../../data/site.ts"

export function Footer() {
  return (
    <footer className="site-safe-bottom bg-emerald-900 px-5 py-14 pr-20 text-bg sm:pr-24">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-serif text-3xl">
            {site.collection}
            <span className="text-copper">.</span>
          </p>
          <p className="mt-2 text-bg/80">Thoughtful gifts for every moment</p>
        </div>
        <div className="flex flex-col gap-3 text-sm">
          <Link to="/contact" className="underline underline-offset-4">
            Ask about a gift
          </Link>
          <Link to="/gallery">Gallery</Link>
          <Link to="/about">About</Link>
          <Link to="/admin">Manage photos</Link>
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            {policies.map((policy) => (
              <Link key={policy.slug} to={`/policies/${policy.slug}`}>
                {policy.title}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
