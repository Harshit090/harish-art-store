import { useEffect, useState } from "react"
import { Link, useLocation } from "react-router-dom"
import { CartMenu } from "../shop/CartMenu.tsx"

const links = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
]

export function Header() {
  const [open, setOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setOpen(false)
  }, [location.pathname, location.hash])

  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-bg">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
        <Link to="/" className="font-serif text-xl tracking-tight text-ink">
          Harish Art Store<span className="text-copper">.</span>
        </Link>
        <div className="flex items-center gap-2 md:gap-8">
          <nav className="hidden items-center gap-8 md:flex" aria-label="Primary">
            {links.map((link) => (
              <Link key={link.href} to={link.href} className="text-sm text-ink hover:text-emerald-500">
                {link.label}
              </Link>
            ))}
          </nav>
          <CartMenu />
          <button
            type="button"
            className="md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </div>
      {open ? (
        <nav id="mobile-nav" className="page-enter flex flex-col gap-4 border-t border-ink/10 px-5 py-4 md:hidden" aria-label="Primary">
          {links.map((link) => (
            <Link key={link.href} to={link.href} className="text-lg">
              {link.label}
            </Link>
          ))}
        </nav>
      ) : null}
    </header>
  )
}