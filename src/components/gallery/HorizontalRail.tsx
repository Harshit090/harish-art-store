import { useLayoutEffect, useRef } from "react"
import { Link } from "react-router-dom"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import type { GalleryItem } from "../../data/types.ts"
import { useSimpleScrollLayout } from "../../hooks/useSimpleScrollLayout.ts"
import { rootScroller } from "../../lib/root-scroller.ts"
import { useBrowsePanelLive } from "../layout/browse-panel.tsx"
import { Placeholder } from "../ui/Placeholder.tsx"

gsap.registerPlugin(ScrollTrigger)

export function HorizontalRail({
  items,
  speed = 1,
  variant = "default",
  layout = "auto",
}: {
  items: GalleryItem[]
  speed?: number
  variant?: "default" | "loose"
  /** `scroll` = horizontal swipe strip (use on Home inside BrowseSite). */
  layout?: "auto" | "scroll"
}) {
  const simple = layout === "scroll" || useSimpleScrollLayout()
  const live = useBrowsePanelLive()
  const root = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (simple || !live) return
    const section = root.current
    const row = track.current
    if (!section || !row) return
    const ctx = gsap.context(() => {
      gsap.to(row, {
        x: () => -(row.scrollWidth - section.clientWidth),
        ease: "none",
        scrollTrigger: {
          scroller: rootScroller,
          trigger: section,
          start: "top 64px",
          end: () => `+=${Math.max(1, (row.scrollWidth - section.clientWidth) * speed)}`,
          pin: true,
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      })
    }, section)
    return () => ctx.revert()
  }, [simple, live, items, speed])

  return (
    <section ref={root} className={`bg-band ${simple ? "" : "overflow-hidden"} ${variant === "loose" ? "py-16" : "py-8"}`}>
      <div className={simple ? "overflow-x-auto scroll-smooth px-5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" : "overflow-hidden"}>
        <div ref={track} className={`flex w-max gap-4 pb-2 ${simple ? "snap-x snap-mandatory pr-5" : "px-5 will-change-transform"}`}>
          {items.map((item) => {
            const card = (
              <>
                <Placeholder slot={item.slot} label={item.title} alt={item.alt} tone={item.tone} className="aspect-[4/5] overflow-hidden" />
                <h3 className="mt-3 font-serif text-2xl">{item.title}</h3>
              </>
            )
            return item.href ? (
              <Link key={item.id} to={item.href} className="w-[70vw] max-w-sm shrink-0 snap-start">
                {card}
              </Link>
            ) : (
              <article key={item.id} className="w-[70vw] max-w-sm shrink-0 snap-start">
                {card}
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
