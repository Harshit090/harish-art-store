import { Link, useLocation } from "react-router-dom"
import { primaryBrowsePanels } from "../../lib/browse-motion.ts"

export function PrimaryBrowseRail({ className = "", id, large }: { className?: string; id?: string; large?: boolean }) {
  const { pathname } = useLocation()

  function active(path: string) {
    if (path === "/") return pathname === "/"
    return pathname === path || pathname.startsWith(`${path}/`)
  }

  return (
    <nav id={id} aria-label="Primary" className={className}>
      {primaryBrowsePanels.map((item) => {
        const on = active(item.path)
        return (
          <Link
            key={item.path}
            to={item.path}
            aria-current={on ? "page" : undefined}
            className={`hover:text-emerald-500 ${large ? "text-lg" : "text-sm"} ${on ? "text-emerald-500 underline underline-offset-4" : "text-ink"}`}
          >
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}