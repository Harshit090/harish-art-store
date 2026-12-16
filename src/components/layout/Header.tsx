import { useEffect, useState } from "react"
import { Link, useLocation } from "react-router-dom"
import { CartMenu } from "../shop/CartMenu.tsx"
import { PrimaryBrowseRail } from "./PrimaryBrowseRail.tsx"

export function Header() {
  const [open, setOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setOpen(false)
  }, [location.pathname, location.hash])

  return (
    <header className="site-safe-top sticky top-0 z-40 border-b border-ink/10 bg-bg">
      <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-2 px-4 md:gap-4 md:px-5">
        <Link to="/" className="font-serif text-xl tracking-tight text-ink">
          Harish Art Store<span className="text-copper">.</span>
        </Link>
        <div className="flex items-center gap-2 md:gap-8">
          <PrimaryBrowseRail className="hidden items-center gap-8 md:flex" />
          <CartMenu />
          <button
            type="button"
            className="min-h-11 min-w-11 px-2 text-sm md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </div>
      {open ? (
        <PrimaryBrowseRail
          id="mobile-nav"
          large
          className="page-enter flex flex-col gap-4 border-t border-ink/10 px-5 py-4 md:hidden"
        />
      ) : null}
    </header>
  )
}