import { useLayoutEffect, useRef } from "react"
import { Link } from "react-router-dom"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import type { GalleryItem } from "../../data/types.ts"
import { useSimpleScrollLayout } from "../../hooks/useSimpleScrollLayout.ts"
import { useBrowsePanelLive } from "../layout/browse-panel.tsx"
import { Placeholder } from "../ui/Placeholder.tsx"

gsap.registerPlugin(ScrollTrigger)

export function ParallaxDrift({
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
  const simple = useSimpleScrollLayout()
  const live = useBrowsePanelLive()
  const root = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (simple || !live) return
    const el = root.current
    if (!el) return
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((node) => {
        gsap.fromTo(node, { y: 12 }, {
          y: -12,
          ease: "none",
          scrollTrigger: { trigger: node, start: "top bottom", end: "bottom top", scrub: true },
        })
      })
    }, el)
    return () => ctx.revert()
  }, [simple, live, items, speed])

  return (
    <div ref={root} className={`mx-auto grid w-full max-w-6xl px-5 md:grid-cols-2 ${variant === "loose" ? "gap-16" : "gap-8"}`}>
      {items.map((item, index) => (
        <article key={item.id} className={index % 3 === 0 ? "md:col-span-2" : ""}>
          <h2 className="relative z-10 mb-3 font-serif text-3xl">{item.title}</h2>
          <button type="button" className="block w-full overflow-hidden rounded-media text-left" onClick={() => onSelect?.(item.id)}>
            <div data-parallax data-speed={String(speed)}>
              <Placeholder slot={item.slot} label={item.title} alt={item.alt} tone={item.tone} className={`origin-center scale-110 ${index % 3 === 0 ? "aspect-[16/9]" : "aspect-[4/5]"}`} />
            </div>
          </button>
          {item.href ? (
            <Link to={item.href} className="text-sm text-emerald-700 underline underline-offset-4">
              View
            </Link>
          ) : null}
        </article>
      ))}
    </div>
  )
}
