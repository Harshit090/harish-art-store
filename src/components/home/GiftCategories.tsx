import { Link } from "react-router-dom"
import { giftBands } from "../../data/home.ts"
import { Placeholder } from "../ui/Placeholder.tsx"

export function GiftCategories() {
  return (
    <section id="gifts" className="scroll-mt-below-header bg-band px-5 py-20">
      <div className="mx-auto max-w-6xl">
        <p className="text-xs uppercase tracking-[0.22em] text-copper">Find their kind of wonderful</p>
        <h2 className="mt-3 font-serif text-4xl text-ink sm:text-5xl md:text-6xl">Gifts worth giving.</h2>
        <div className="mt-10">
          {giftBands.map((band) => (
            <Link key={band.n} to={band.href} className="group grid gap-6 border-t border-ink/10 py-8 md:grid-cols-[6rem_1fr_1.1fr]">
              <p className="font-serif text-3xl text-copper">{band.n}</p>
              <div>
                <h3 className="font-serif text-3xl">{band.title}</h3>
                <p className="mt-3 max-w-sm md:max-h-0 md:overflow-hidden md:opacity-0 md:transition-all md:duration-[700ms] md:ease-[cubic-bezier(0.5,0,0,1)] md:group-hover:max-h-24 md:group-hover:opacity-100 md:group-focus-visible:max-h-24 md:group-focus-visible:opacity-100">
                  {band.body}
                </p>
              </div>
              <Placeholder slot={band.slot} label={band.title} tone={band.tone} className="aspect-[16/9]" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
