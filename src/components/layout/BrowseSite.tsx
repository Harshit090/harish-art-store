import { lazy, Suspense, useEffect, useRef, useState } from "react"
import { useLocation } from "react-router-dom"
import { scrollPageTop } from "../../hooks/useLenis.ts"
import { useNarrowViewport } from "../../hooks/useMediaQuery.ts"
import { useReducedMotion } from "../../hooks/useReducedMotion.ts"
import { browseEase, browseSlideMs, primaryBrowseIndex, primaryBrowsePanels } from "../../lib/browse-motion.ts"
import { BrowsePanelLiveProvider } from "./browse-panel.tsx"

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

function PanelBody({ id, live }: { id: (typeof primaryBrowsePanels)[number]["id"]; live: boolean }) {
  return (
    <BrowsePanelLiveProvider live={live}>
      <Suspense fallback={<p className="px-5 py-12 text-muted">Loading…</p>}>{panelPage(id)}</Suspense>
    </BrowsePanelLiveProvider>
  )
}

export function BrowseSite() {
  const { pathname } = useLocation()
  const reduced = useReducedMotion()
  const narrow = useNarrowViewport()
  const index = primaryBrowseIndex(pathname)
  const trackRef = useRef<HTMLDivElement>(null)
  const [glide, setGlide] = useState(false)
  const seenIndex = useRef(index)
  const [slideFrom, setSlideFrom] = useState<number | null>(null)
  const activePanel = primaryBrowsePanels[index]

  useEffect(() => setGlide(true), [])

  useEffect(() => {
    if (seenIndex.current === index) return
    const from = seenIndex.current
    seenIndex.current = index
    setSlideFrom(from)
    scrollPageTop()
    const timer = window.setTimeout(() => setSlideFrom(null), browseSlideMs)
    return () => window.clearTimeout(timer)
  }, [index])

  function panelExpanded(panelIndex: number) {
    if (panelIndex === index) return true
    if (slideFrom !== null && panelIndex === slideFrom) return true
    return false
  }

  if (narrow) {
    return (
      <section data-browse-panel={activePanel.id}>
        <PanelBody id={activePanel.id} live />
      </section>
    )
  }

  return (
    <div className="w-full overflow-x-clip">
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
          const expanded = panelExpanded(panelIndex)
          return (
            <section
              key={panel.id}
              data-browse-panel={panel.id}
              aria-hidden={!live}
              className={`shrink-0 self-start ${expanded ? "" : "pointer-events-none h-0 overflow-hidden"}`}
              style={{ width: `${panelWidthPct}%` }}
              inert={!live ? true : undefined}
            >
              <PanelBody id={panel.id} live={live} />
            </section>
          )
        })}
      </div>
    </div>
  )
}