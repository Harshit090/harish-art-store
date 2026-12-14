import { useLayoutEffect, useRef } from "react"
import { Link } from "react-router-dom"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import type { Scene } from "../../data/types.ts"
import { useReducedMotion } from "../../hooks/useReducedMotion.ts"
import { Placeholder } from "../ui/Placeholder.tsx"

gsap.registerPlugin(ScrollTrigger)

const HEADER = 64

function SceneBody({ scene }: { scene: Scene }) {
  return (
    <>
      <div className="relative z-10 flex flex-col justify-end p-5 md:p-10">
        <p className="text-xs uppercase tracking-[0.22em] text-copper">{scene.eyebrow}</p>
        <h2 className="mt-3 font-serif text-4xl leading-tight text-ink md:text-6xl">{scene.title}</h2>
        <p className="mt-4 max-w-md text-lg text-ink">{scene.body}</p>
        {scene.cta ? (
          <Link className="mt-6 inline-flex text-emerald-700 underline underline-offset-4" to={scene.cta.href}>
            {scene.cta.label}
          </Link>
        ) : null}
      </div>
      <Placeholder slot={scene.slot} label={scene.imageLabel} alt={scene.alt} tone={scene.tone} className="min-h-[34svh] rounded-none md:min-h-0" />
    </>
  )
}

export function ScrollStory({ scenes, label }: { scenes: Scene[]; label: string }) {
  const reduced = useReducedMotion()
  const root = useRef<HTMLElement>(null)
  const counter = useRef<HTMLParagraphElement>(null)
  const bar = useRef<HTMLSpanElement>(null)
  const total = scenes.filter((scene) => !scene.finale).length

  useLayoutEffect(() => {
    if (reduced) return
    const section = root.current
    if (!section) return
    const ctx = gsap.context(() => {
      const visuals = gsap.utils.toArray<HTMLElement>("[data-scene]")
      gsap.set(visuals, { opacity: 0, scale: 1.06, y: 16, pointerEvents: "none" })
      if (visuals[0]) gsap.set(visuals[0], { opacity: 1, scale: 1, y: 0, pointerEvents: "auto" })
      const mm = gsap.matchMedia()
      const build = (factor: number) => {
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: `top ${HEADER}px`,
            end: () => `+=${Math.round((scenes.length - 1) * window.innerHeight * factor)}`,
            pin: "[data-stage]",
            scrub: 0.4,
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
          if (scene.finale) timeline.set(visuals[index], { scale: 0.96 }, at + 0.28)
        })
      }
      mm.add("(max-width: 767px)", () => build(0.7))
      mm.add("(min-width: 768px)", () => build(1))
    }, section)
    return () => ctx.revert()
  }, [reduced, scenes, label, total])

  if (reduced) {
    return (
      <div className="grid">
        {scenes.map((scene) => (
          <article key={scene.id} className="grid md:grid-cols-2">
            <SceneBody scene={scene} />
          </article>
        ))}
      </div>
    )
  }

  return (
    <section ref={root} className="relative bg-bg">
      <div data-stage className="relative grid h-[calc(100svh-4rem)] overflow-hidden">
        {scenes.map((scene, index) => (
          <div
            key={scene.id}
            data-scene
            className="absolute inset-0 grid md:grid-cols-2"
            style={{ opacity: index === 0 ? 1 : 0 }}
          >
            <SceneBody scene={scene} />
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
