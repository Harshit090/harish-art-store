import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react"
import { Helmet } from "react-helmet-async"
import { Link, Navigate, Outlet, useLocation } from "react-router-dom"
import { scrollPageTop } from "../../hooks/useLenis.ts"
import { fetchAdminSession } from "../../lib/admin-client.ts"

const previewLinks = [
  { to: "/admin/studio/home", label: "Home preview" },
  { to: "/admin/studio/gallery", label: "Gallery preview" },
  { to: "/admin/studio/products", label: "Products" },
]

const SITE_HEADER_PX = 64

function useStudioChromeHeight(barRef: RefObject<HTMLDivElement | null>) {
  useLayoutEffect(() => {
    const root = document.documentElement
    const apply = () => {
      const barH = barRef.current?.offsetHeight ?? 0
      root.style.setProperty("--chrome-stack-h", `${SITE_HEADER_PX + barH}px`)
      root.dataset.studioChrome = ""
    }
    apply()
    const ro = new ResizeObserver(apply)
    if (barRef.current) ro.observe(barRef.current)
    window.addEventListener("resize", apply)
    return () => {
      ro.disconnect()
      window.removeEventListener("resize", apply)
      root.style.removeProperty("--chrome-stack-h")
      delete root.dataset.studioChrome
    }
  }, [barRef])
}

export function AdminStudioShell() {
  const location = useLocation()
  const barRef = useRef<HTMLDivElement>(null)
  const [authed, setAuthed] = useState<boolean | null>(null)
  useStudioChromeHeight(barRef)

  useEffect(() => {
    fetchAdminSession()
      .then((data) => setAuthed(data.ok === true))
      .catch(() => setAuthed(false))
  }, [])

  useEffect(() => {
    scrollPageTop()
  }, [location.pathname])

  if (authed === null) {
    return <p className="px-5 py-10 text-muted">Checking studio access…</p>
  }

  if (!authed) {
    return <Navigate to="/admin" replace state={{ from: location.pathname }} />
  }

  const livePath =
    location.pathname.replace(/^\/admin\/studio\/?/, "") === "gallery"
      ? "/gallery"
      : location.pathname.includes("/products")
        ? "/shop"
        : "/"

  return (
    <>
      <Helmet>
        <title>Studio preview</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <div
        ref={barRef}
        className="sticky top-16 z-[35] border-b border-ink/10 bg-band shadow-[0_1px_0_rgb(var(--ink-rgb)/0.06)] backdrop-blur-sm"
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-5 py-2.5 text-sm">
          <span className="font-medium text-ink">Studio preview</span>
          <nav className="flex flex-wrap items-center gap-2" aria-label="Studio">
            <Link
              to="/admin/studio"
              className={`rounded-control px-2.5 py-1 ${location.pathname === "/admin/studio" ? "bg-emerald-700 text-bg" : "text-ink hover:bg-bg/60"}`}
            >
              Hub
            </Link>
            {previewLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`rounded-control px-2.5 py-1 ${location.pathname === link.to ? "bg-emerald-700 text-bg" : "text-ink hover:bg-bg/60"}`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <span className="ml-auto flex flex-wrap items-center gap-3">
            <a href={livePath} target="_blank" rel="noreferrer" className="text-emerald-500 hover:text-emerald-700">
              View live page
            </a>
            <Link to="/admin" className="text-muted hover:text-ink">
              Account
            </Link>
          </span>
        </div>
      </div>
      <Outlet />
    </>
  )
}
