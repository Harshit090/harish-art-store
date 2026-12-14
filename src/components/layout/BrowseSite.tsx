import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from "react"
import { useLocation } from "react-router-dom"
import { scrollPageTop } from "../../hooks/useLenis.ts"
import { useReducedMotion } from "../../hooks/useReducedMotion.ts"
import { browseEase, browseSlideMs, primaryBrowseIndex, primaryBrowsePanels } from "../../lib/browse-motion.ts"

const Home = lazy(() => import("../../pages/Home.tsx"))
const Gallery = lazy(() => import("../../pages/Gallery.tsx"))
const Shop = lazy(() => import("../../pages/Shop.tsx"))

const panelCount = primaryBrowsePanels.length
const panelWidthPct = 100 / panelCount

function panelPage(id: (typeof primaryBrowsePanels)[number]["id"]) {
  if (id === "gallery") return <Gallery />
  if (id === "shop") return <Shop />
  return <Home />
}

export function BrowseSite() {
  const { pathname } = useLocation()
  const reduced = useReducedMotion()
  const index = primaryBrowseIndex(pathname)
  const trackRef = useRef<HTMLDivElement>(null)
  const [frameHeight, setFrameHeight] = useState<number | null>(null)
  const [glide, setGlide] = useState(false)
  const seenIndex = useRef(index)

  useEffect(() => setGlide(true), [])

  useEffect(() => {
    if (seenIndex.current === index) return
    seenIndex.current = index
    scrollPageTop()
  }, [index])

  useLayoutEffect(() => {
    const track = trackRef.current
    const panel = track?.querySelector<HTMLElement>(`[data-browse-panel="${primaryBrowsePanels[index].id}"]`)
    if (!panel) return
    const apply = () => setFrameHeight(panel.offsetHeight)
    apply()
    const observer = new ResizeObserver(apply)
    observer.observe(panel)
    return () => observer.disconnect()
  }, [index, pathname])

  return (
    <div className="overflow-hidden" style={frameHeight != null ? { height: frameHeight } : undefined}>
      <div
        ref={trackRef}
        className="flex items-start"
        style={{
          width: `${panelCount * 100}%`,
          transform: `translateX(-${index * panelWidthPct}%)`,
          transition: glide && !reduced ? `transform ${browseSlideMs}ms ${browseEase}` : "none",
        }}
      >
        {primaryBrowsePanels.map((panel, panelIndex) => {
          const live = panelIndex === index
          return (
            <section
              key={panel.id}
              data-browse-panel={panel.id}
              aria-hidden={!live}
              className="shrink-0 self-start"
              style={{ width: `${panelWidthPct}%` }}
              inert={!live ? true : undefined}
            >
              <Suspense fallback={<p className="px-5 py-12 text-muted">Loading…</p>}>{panelPage(panel.id)}</Suspense>
            </section>
          )
        })}
      </div>
    </div>
  )
}