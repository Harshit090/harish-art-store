import { Link } from "react-router-dom"
import { occasions } from "../../data/occasions.ts"

const tiles = {
  tan: "bg-tan",
  sage: "bg-sage",
  band: "bg-band",
} as const

export function OccasionTiles() {
  return (
    <section id="occasions" className="scroll-mt-below-header mx-auto max-w-6xl px-5 py-20">
      <p className="text-xs uppercase tracking-[0.22em] text-copper">For all the reasons to celebrate</p>
      <h2 className="mt-3 max-w-3xl font-serif text-4xl text-ink sm:text-5xl md:text-6xl">Every occasion deserves a little magic.</h2>
      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {occasions.map((occasion) => (
          <Link key={occasion.id} to={`/occasions/${occasion.slug}`} className={`${tiles[occasion.tile]} ease-move flex min-h-40 items-end justify-between rounded-card p-6 hover:-translate-y-1`}>
            <span className="font-serif text-4xl">{occasion.title}</span>
            <span aria-hidden="true">→</span>
          </Link>
        ))}
      </div>
    </section>
  )
}
