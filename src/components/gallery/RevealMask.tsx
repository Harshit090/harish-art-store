import { useLayoutEffect, useRef } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import type { GalleryItem } from "../../data/types.ts"
import { useReducedMotion } from "../../hooks/useReducedMotion.ts"
import { Placeholder } from "../ui/Placeholder.tsx"

gsap.registerPlugin(ScrollTrigger)

export function RevealMask({
  items,
  speed = 1,
  variant = "default",
  onSelect,
}: {
  items: GalleryItem[]
  speed?: number
  variant?: "default" | "loose"
  onSelect?: (id: string) => void
}) {
  const reduced = useReducedMotion()
  const root = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (reduced) return
    const el = root.current
    if (!el) return
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((node) => {
        gsap.fromTo(
          node,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            transformOrigin: variant === "loose" ? "center center" : "top center",
            scrollTrigger: {
              trigger: node,
              start: "top 85%",
              end: "top 35%",
              scrub: speed,
            },
          },
        )
      })
    }, el)
    return () => ctx.revert()
  }, [reduced, items, speed, variant])

  return (
    <div ref={root} className="mx-auto grid max-w-6xl gap-10 px-5">
      {items.map((item) => (
        <article key={item.id}>
          <button type="button" className="block w-full overflow-hidden text-left" onClick={() => onSelect?.(item.id)}>
            <div data-reveal>
              <Placeholder slot={item.slot} label={item.title} alt={item.alt} tone={item.tone} className="aspect-[16/9]" />
            </div>
          </button>
          <h2 className="mt-3 font-serif text-3xl">{item.title}</h2>
        </article>
      ))}
    </div>
  )
}
