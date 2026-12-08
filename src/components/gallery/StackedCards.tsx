import { useLayoutEffect, useRef } from "react"
import { Link } from "react-router-dom"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import type { GalleryItem } from "../../data/types.ts"
import { useReducedMotion } from "../../hooks/useReducedMotion.ts"
import { Placeholder } from "../ui/Placeholder.tsx"

gsap.registerPlugin(ScrollTrigger)

export function StackedCards({
  items,
  speed = 1,
  variant = "default",
}: {
  items: GalleryItem[]
  speed?: number
  variant?: "default" | "loose"
}) {
  const reduced = useReducedMotion()
  const root = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (reduced) return
    const el = root.current
    if (!el) return
    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>("[data-card]")
      cards.forEach((card, index) => {
        if (index === cards.length - 1) return
        gsap.to(card, {
          scale: 1 - 0.06 * speed,
          opacity: 0.55,
          scrollTrigger: { trigger: card, start: "top 6rem", end: "bottom 6rem", scrub: true },
        })
      })
    }, el)
    return () => ctx.revert()
  }, [reduced, items, speed])

  return (
    <div ref={root} className={`mx-auto max-w-3xl px-5 ${variant === "loose" ? "space-y-16" : ""}`}>
      {items.map((item) => {
        const body = (
          <>
            <Placeholder slot={item.slot} label={item.title} alt={item.alt} tone={item.tone} className="aspect-[4/5]" />
            <h2 className="mt-3 font-serif text-3xl">{item.title}</h2>
          </>
        )
        const className = reduced ? "mb-8 block" : "sticky top-24 mb-8 block bg-bg"
        return item.href ? (
          <Link key={item.id} to={item.href} data-card className={className}>
            {body}
          </Link>
        ) : (
          <article key={item.id} data-card className={className}>
            {body}
          </article>
        )
      })}
    </div>
  )
}
