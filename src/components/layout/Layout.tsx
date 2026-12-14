import { useEffect, useLayoutEffect, useRef } from "react"
import { Outlet, useLocation } from "react-router-dom"
import { SiteCatalog } from "../site-catalog.tsx"
import { SiteImages } from "../site-images.tsx"
import { scrollPage, useLenis } from "../../hooks/useLenis.ts"
import { layoutOutletKey, shouldPageEnter } from "../../lib/route-transition.ts"
import { CartProvider } from "../shop/cart-context.tsx"
import { Footer } from "./Footer.tsx"
import { Header } from "./Header.tsx"
import { WhatsAppButton } from "./WhatsAppButton.tsx"

export function Layout() {
  useLenis()
  const { pathname, hash } = useLocation()
  const outletKey = layoutOutletKey(pathname)
  const prevPath = useRef(pathname)
  const pageEnter = prevPath.current !== pathname && shouldPageEnter(pathname, prevPath.current)

  useLayoutEffect(() => {
    prevPath.current = pathname
  }, [pathname])

  useEffect(() => {
    let frame = 0
    let tries = 0
    const go = () => {
      const ready = !hash || (/^#[A-Za-z][\w-]*$/.test(hash) && document.querySelector(hash))
      if (ready || tries > 40) {
        scrollPage(hash || 0)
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
      <CartProvider>
      <div className="flex min-h-svh flex-col">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-bg focus:px-3 focus:py-2"
      >
        Skip to content
      </a>
      <Header />
      <main id="content" className="flex-1" tabIndex={-1}>
        <div key={outletKey} className={pageEnter ? "page-enter" : undefined}>
          <Outlet />
        </div>
      </main>
      <Footer />
      </div>
      <WhatsAppButton />
      </CartProvider>
      </SiteCatalog>
    </SiteImages>
  )
}
