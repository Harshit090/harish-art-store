import { useLayoutEffect, useRef } from "react"
import { Link } from "react-router-dom"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import type { Scene } from "../../data/types.ts"
import { useSimpleScrollLayout } from "../../hooks/useSimpleScrollLayout.ts"
import { rootScroller } from "../../lib/root-scroller.ts"
import { useBrowsePanelLive } from "../layout/browse-panel.tsx"
import { Placeholder } from "../ui/Placeholder.tsx"

gsap.registerPlugin(ScrollTrigger)

const HEADER = 64

function SceneCopy({ scene }: { scene: Scene }) {
  return (
    <>
      <p className="text-xs uppercase tracking-[0.22em] text-copper">{scene.eyebrow}</p>
      <h2 className="mt-3 font-serif text-3xl leading-tight text-ink sm:text-4xl md:text-6xl">{scene.title}</h2>
      <p className="mt-4 max-w-md text-base text-ink md:text-lg">{scene.body}</p>
      {scene.cta ? (
        <Link className="mt-6 inline-flex text-emerald-700 underline underline-offset-4" to={scene.cta.href}>
          {scene.cta.label}
        </Link>
      ) : null}
    </>
  )
}

function SceneBody({ scene, stacked }: { scene: Scene; stacked: boolean }) {
  const imageClass = stacked
    ? "h-full min-h-[14rem] w-full rounded-none sm:min-h-[18rem] md:min-h-[16rem] md:rounded-media"
    : "min-h-[12rem] h-full w-full rounded-none md:min-h-0"

  const image = (
    <Placeholder slot={scene.slot} label={scene.imageLabel} alt={scene.alt} tone={scene.tone} className={imageClass} />
  )

  if (stacked) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 md:items-stretch">
        <div className="relative min-h-[14rem] md:min-h-[18rem]">{image}</div>
        <div className="flex flex-col justify-end p-5 md:p-10">
          <SceneCopy scene={scene} />
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="relative z-10 flex flex-col justify-end p-5 md:p-10">
        <SceneCopy scene={scene} />
      </div>
      <div className="relative min-h-[12rem] md:min-h-0">{image}</div>
    </>
  )
}

function StackedScrollStory({ scenes, label }: { scenes: Scene[]; label: string }) {
  const total = scenes.filter((scene) => !scene.finale).length
  return (
    <section className="bg-bg">
      {scenes.map((scene, index) => {
        const step = scene.finale ? "All together" : `${label} ${index + 1} of ${total}`
        return (
          <article
            key={scene.id}
            className={`border-b border-ink/10 last:border-b-0 ${scene.finale ? "bg-band" : ""}`}
          >
            <p className="px-5 pb-2 pt-6 text-xs uppercase tracking-[0.2em] text-copper md:px-8">{step}</p>
            <SceneBody scene={scene} stacked />
          </article>
        )
      })}
    </section>
  )
}

export function ScrollStory({
  scenes,
  label,
  layout = "auto",
}: {
  scenes: Scene[]
  label: string
  /** `stack` shows every scene with images (use on Home — pin mode clips inside BrowseSite). */
  layout?: "auto" | "stack"
}) {
  const autoSimple = useSimpleScrollLayout()
  const simple = layout === "stack" || autoSimple
  const live = useBrowsePanelLive()
  const root = useRef<HTMLElement>(null)
  const counter = useRef<HTMLParagraphElement>(null)
  const bar = useRef<HTMLSpanElement>(null)
  const total = scenes.filter((scene) => !scene.finale).length

  useLayoutEffect(() => {
    if (simple || !live) return
    const section = root.current
    if (!section) return
    const ctx = gsap.context(() => {
      const visuals = gsap.utils.toArray<HTMLElement>("[data-scene]")
      gsap.set(visuals, { opacity: 0, scale: 1.06, y: 16, pointerEvents: "none" })
      if (visuals[0]) gsap.set(visuals[0], { opacity: 1, scale: 1, y: 0, pointerEvents: "auto" })
      const timeline = gsap.timeline({
        scrollTrigger: {
          scroller: rootScroller,
          trigger: section,
          start: `top ${HEADER}px`,
          end: () => `+=${Math.round((scenes.length - 1) * window.innerHeight)}`,
          pin: "[data-stage]",
          scrub: 0.4,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const index = Math.round(self.progress * (scenes.length - 1))
            const scene = scenes[index]
            if (counter.current) {
              counter.current.textContent = scene?.finale ? "All together" : `${label} ${index + 1} of ${total}`
            }
            if (bar.current) bar.current.style.transform = `scaleX(${self.progress})`
          },
        },
      })
      scenes.forEach((scene, index) => {
        if (index === 0) return
        const at = index - 1 + 0.72
        timeline.to(visuals[index], { opacity: 1, scale: 1, y: 0, pointerEvents: "auto", duration: 0.28 }, at)
        timeline.to(visuals[index - 1], { opacity: 0, y: 0, pointerEvents: "none", duration: 0.28 }, at)
        if (scene.finale) timeline.set(visuals[index], { scale: 1 }, at + 0.28)
      })
    }, section)
    let raf2 = 0
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        ScrollTrigger.refresh()
        ScrollTrigger.sort()
      })
    })
    return () => {
      cancelAnimationFrame(raf1)
      cancelAnimationFrame(raf2)
      ctx.revert()
    }
  }, [simple, live, scenes, label, total])

  if (simple) {
    return <StackedScrollStory scenes={scenes} label={label} />
  }

  return (
    <section ref={root} className="relative bg-bg">
      <div data-stage className="relative grid h-[calc(100svh-4rem)] min-h-[20rem] overflow-hidden">
        {scenes.map((scene, index) => (
          <div
            key={scene.id}
            data-scene
            className="absolute inset-0 grid grid-cols-1 md:grid-cols-2"
            style={{ opacity: index === 0 ? 1 : 0 }}
          >
            <SceneBody scene={scene} stacked={false} />
          </div>
        ))}
        <p ref={counter} aria-live="polite" className="absolute left-5 top-5 z-10 text-xs uppercase tracking-[0.2em] text-copper">
          {`${label} 1 of ${total}`}
        </p>
        <span className="absolute bottom-0 left-0 right-0 z-10 h-px bg-ink/10">
          <span ref={bar} className="block h-px origin-left bg-copper" style={{ transform: "scaleX(0)" }} />
        </span>
      </div>
    </section>
  )
}