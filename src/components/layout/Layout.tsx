import { useEffect, useRef } from "react"
import { Outlet, useLocation } from "react-router-dom"
import { SiteCatalog } from "../site-catalog.tsx"
import { SiteImages } from "../site-images.tsx"
import { scrollPage, useLenis } from "../../hooks/useLenis.ts"
import { Footer } from "./Footer.tsx"
import { Header } from "./Header.tsx"
import { WhatsAppButton } from "./WhatsAppButton.tsx"

export function Layout() {
  useLenis()
  const { pathname, hash } = useLocation()
  const path = useRef<string | null>(null)

  useEffect(() => {
    const samePage = path.current === pathname
    path.current = pathname
    let frame = 0
    let tries = 0
    const go = () => {
      const node = hash && /^#[A-Za-z][\w-]*$/.test(hash) ? document.querySelector(hash) : null
      const ready = !hash || node
      if (ready || tries > 40) {
        scrollPage(hash || 0)
        if (samePage && node instanceof HTMLElement && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          node.classList.remove("section-arrive")
          requestAnimationFrame(() => {
            requestAnimationFrame(() => node.classList.add("section-arrive"))
          })
        }
        return
      }
      tries += 1
      frame = requestAnimationFrame(go)
    }
    frame = requestAnimationFrame(go)
    return () => cancelAnimationFrame(frame)
  }, [pathname, hash])

  return (
    <SiteImages>
      <SiteCatalog>
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-bg focus:px-3 focus:py-2"
      >
        Skip to content
      </a>
      <Header />
      <main id="content" tabIndex={-1}>
        <div key={pathname} className="page-enter">
          <Outlet />
        </div>
      </main>
      <Footer />
      <WhatsAppButton />
      </SiteCatalog>
    </SiteImages>
  )
}
