import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { pageScrollMoving } from "../../hooks/useLenis.ts"
import { useReducedMotion } from "../../hooks/useReducedMotion.ts"

const sections = [
  { id: "gifts", label: "Our gifts" },
  { id: "occasions", label: "Occasions" },
  { id: "contact", label: "Get in touch" },
] as const

const ease = "cubic-bezier(0.5, 0, 0, 1)"

export function HomeSections() {
  const reduced = useReducedMotion()
  const navigate = useNavigate()
  const { hash } = useLocation()
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  const [active, setActive] = useState<(typeof sections)[number]["id"]>("gifts")
  const [bubble, setBubble] = useState({ x: 0, w: 0 })
  const [glide, setGlide] = useState(false)

  useEffect(() => {
    const nodes = sections.map((item) => document.getElementById(item.id)).filter((node): node is HTMLElement => node != null)
    if (!nodes.length) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (pageScrollMoving()) return
        const hit = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        const id = hit?.target.id
        if (id === "gifts" || id === "occasions" || id === "contact") setActive(id)
      },
      { rootMargin: "-20% 0px -55% 0px", threshold: [0.15, 0.4] },
    )
    for (const node of nodes) observer.observe(node)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const id = hash.slice(1)
    if (id === "gifts" || id === "occasions" || id === "contact") setActive(id)
  }, [hash])

  useLayoutEffect(() => {
    const index = sections.findIndex((item) => item.id === active)
    const node = buttons.current[index]
    if (!node) return
    setBubble({ x: node.offsetLeft, w: node.offsetWidth })
  }, [active])

  useEffect(() => setGlide(true), [])

  function choose(id: (typeof sections)[number]["id"]) {
    setActive(id)
    navigate(`/#${id}`)
  }

  return (
    <div className="sticky top-16 z-30 flex justify-center px-3 py-2 md:px-5 md:py-3">
      <div className="relative flex max-w-full gap-1 overflow-x-auto rounded-full border border-bg/70 bg-bg/30 p-1 backdrop-blur-xl [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <span
          aria-hidden="true"
          className="absolute bottom-1 top-1 rounded-full bg-bg/70 backdrop-blur-xl"
          style={{
            width: bubble.w,
            transform: `translateX(${bubble.x}px)`,
            transition: glide && !reduced ? `transform 1000ms ${ease}, width 1000ms ${ease}` : "none",
          }}
        />
        {sections.map((item, index) => (
          <button
            key={item.id}
            ref={(node) => {
              buttons.current[index] = node
            }}
            type="button"
            aria-pressed={active === item.id}
            onClick={() => choose(item.id)}
            className="relative shrink-0 rounded-full px-3 py-2 text-xs text-ink md:px-4 md:py-1.5 md:text-sm"
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  )
}
