import { Link } from "react-router-dom"
import { Placeholder } from "../ui/Placeholder.tsx"

export function Hero() {
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 md:grid-cols-2 md:py-24">
      <div>
        <p className="text-xs uppercase tracking-[0.22em] text-copper">Thoughtful gifts, made memorable</p>
        <h1 className="mt-4 font-serif text-5xl leading-[1.05] text-ink md:text-7xl">A little something for every big feeling.</h1>
        <p className="mt-6 max-w-md text-lg text-muted">
          Discover customised photo frames, keychains, perfumes, personalized gifts, home and lifestyle gifts, occasion gifts, wallpapers, and posters at Harish Collection.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-5">
          <Link to="/shop" className="bg-emerald-700 px-6 py-3 text-bg hover:bg-emerald-500">
            Explore our gifts
          </Link>
          <Link to="/contact" className="underline underline-offset-4">
            Make it yours
          </Link>
        </div>
      </div>
      <div className="relative">
        <div className="absolute bottom-0 left-0 h-2/3 w-2/3 -translate-x-4 translate-y-4 rounded-[1.5rem] bg-tan" aria-hidden="true" />
        <Placeholder slot="hero" label="Store interior" alt="The Harish Collection studio" tone="sage" className="relative aspect-[4/5] rounded-[1.5rem]" />
      </div>
    </section>
  )
}
