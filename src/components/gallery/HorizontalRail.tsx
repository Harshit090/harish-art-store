import { useLayoutEffect, useRef } from "react"
import { Link } from "react-router-dom"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import type { GalleryItem } from "../../data/types.ts"
import { useReducedMotion } from "../../hooks/useReducedMotion.ts"
import { Placeholder } from "../ui/Placeholder.tsx"

gsap.registerPlugin(ScrollTrigger)

export function HorizontalRail({
  items,
  speed = 1,
  variant = "default",
}: {
  items: GalleryItem[]
  speed?: number
  variant?: "default" | "loose"
}) {
  const reduced = useReducedMotion()
  const root = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (reduced) return
    const section = root.current
    const row = track.current
    if (!section || !row) return
    const ctx = gsap.context(() => {
      gsap.to(row, {
        x: () => -(row.scrollWidth - section.clientWidth),
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top 64px",
          end: () => `+=${Math.max(1, (row.scrollWidth - section.clientWidth) * speed)}`,
          pin: true,
          scrub: true,
          invalidateOnRefresh: true,
        },
      })
    }, section)
    return () => ctx.revert()
  }, [reduced, items, speed])

  return (
    <section ref={root} className={`overflow-hidden bg-band ${variant === "loose" ? "py-16" : "py-8"}`}>
      <div className={reduced ? "overflow-x-auto" : "overflow-hidden"}>
        <div ref={track} className="flex w-max gap-4 px-5 will-change-transform">
          {items.map((item) => {
            const card = (
              <>
                <Placeholder slot={item.slot} label={item.title} alt={item.alt} tone={item.tone} className="aspect-[4/5] overflow-hidden" />
                <h3 className="mt-3 font-serif text-2xl">{item.title}</h3>
              </>
            )
            return item.href ? (
              <Link key={item.id} to={item.href} className="w-[70vw] max-w-sm shrink-0">
                {card}
              </Link>
            ) : (
              <article key={item.id} className="w-[70vw] max-w-sm shrink-0">
                {card}
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
