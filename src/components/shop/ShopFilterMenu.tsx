import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { shopFiltersActive, type ShopProductFilters } from "../../lib/catalog-filters.js"
import { ShopFilterFields } from "./ShopFilterBar.tsx"

const cogSize = 40
const openWidthPx = 512
const shellPadY = 6
const openFallbackH = 320

export function ShopFilterMenu({
  toolbar,
  filters,
  onChange,
  onClear,
}: {
  toolbar: ReactNode
  filters: ShopProductFilters
  onChange: (next: ShopProductFilters) => void
  onClear?: () => void
}) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const shellRef = useRef<HTMLDivElement>(null)
  const measureRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const panelId = useId()
  const active = shopFiltersActive(filters)
  const [contentH, setContentH] = useState(openFallbackH)

  const openW = Math.min(openWidthPx, typeof window !== "undefined" ? window.innerWidth - 40 : openWidthPx)

  const measure = useCallback(() => {
    const node = measureRef.current
    if (!node) return
    const next = Math.ceil(node.scrollHeight)
    if (next > 0) setContentH((prev) => (prev === next ? prev : next))
  }, [])

  useLayoutEffect(() => {
    measure()
    const node = measureRef.current
    if (!node || typeof ResizeObserver === "undefined") return
    const ro = new ResizeObserver(() => measure())
    ro.observe(node)
    return () => ro.disconnect()
  }, [measure, filters.price, filters.q, filters.maxPricePaise, active, onClear])

  useLayoutEffect(() => {
    const shell = shellRef.current
    if (!shell) return
    shell.style.setProperty("--shop-filter-open-w", `${openW}px`)
    shell.style.setProperty("--shop-filter-open-h", `${shellPadY + contentH}px`)
  }, [openW, contentH])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }
    const onDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener("keydown", onKey)
    document.addEventListener("click", onDown)
    return () => {
      document.removeEventListener("keydown", onKey)
      document.removeEventListener("click", onDown)
    }
  }, [open])

  function close() {
    setOpen(false)
    triggerRef.current?.focus()
  }

  return (
    <div ref={rootRef} className="shop-filter-cluster relative inline-flex w-full max-w-full flex-col items-end max-md:max-w-6xl md:w-auto">
      {open ? (
        <div
          className="fixed inset-0 z-20 bg-ink/15 md:hidden"
          aria-hidden
          onClick={() => close()}
        />
      ) : null}
      <div className="relative z-50 flex w-full min-w-0 max-w-full items-center gap-1 max-md:px-0.5 md:gap-2">
        {toolbar}
        <button
          ref={triggerRef}
          type="button"
          className={`shop-filter-cog relative grid shrink-0 place-items-center rounded-full border border-bg/70 bg-bg/30 text-ink backdrop-blur-xl hover:bg-bg/50 ${open ? "shop-filter-cog-open" : ""}`}
          style={{ width: cogSize, height: cogSize }}
          aria-expanded={open}
          aria-controls={panelId}
          aria-label={open ? "Close gift filters" : "Gift filters"}
          onClick={(event) => {
            event.stopPropagation()
            setOpen((value) => !value)
          }}
        >
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.75">
            <path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z" />
            <path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2.12 2.12 0 1 1-3 3l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1 1.51V21a2.12 2.12 0 1 1-4.24 0v-.09a1.7 1.7 0 0 0-1-1.51 1.7 1.7 0 0 0-1.87.34l-.06.06a2.12 2.12 0 1 1-3-3l.06-.06a1.7 1.7 0 0 0 .34-1.87 1.7 1.7 0 0 0-1.51-1H3a2.12 2.12 0 1 1 0-4.24h.09a1.7 1.7 0 0 0 1.51-1 1.7 1.7 0 0 0-.34-1.87l-.06-.06a2.12 2.12 0 1 1 3-3l.06.06a1.7 1.7 0 0 0 1.87.34H9a1.7 1.7 0 0 0 1-1.51V3a2.12 2.12 0 1 1 4.24 0v.09a1.7 1.7 0 0 0 1 1.51 1.7 1.7 0 0 0 1.87-.34l.06-.06a2.12 2.12 0 1 1 3 3l-.06.06a1.7 1.7 0 0 0-.34 1.87 1.7 1.7 0 0 0 1.51 1H21a2.12 2.12 0 1 1 0 4.24h-.09a1.7 1.7 0 0 0-1.51 1Z" />
          </svg>
          {active ? <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-copper" aria-hidden /> : null}
        </button>
      </div>

      <div
        id={panelId}
        ref={shellRef}
        className="shop-filter-drop"
        data-open={open ? "true" : "false"}
        role="dialog"
        aria-label="Filter gifts"
        aria-hidden={open ? undefined : true}
        {...(!open ? { inert: true } : {})}
      >
        <div className="shop-filter-drop-inner border border-ink/10 bg-bg shadow-[0_12px_40px_rgb(var(--ink-rgb)/0.1)] max-md:bg-bg md:border-bg/70 md:bg-bg/30 md:shadow-[0_12px_40px_rgb(var(--ink-rgb)/0.1)] md:backdrop-blur-xl">
          <div ref={measureRef} className="shop-filter-drop-content px-5 py-4 md:px-5 md:py-4">
            <div className="mb-4 flex items-center justify-between gap-3 border-b border-ink/10 pb-3">
              <p className="text-xs uppercase tracking-[0.22em] text-copper">Filters</p>
              <button type="button" className="text-sm text-muted underline underline-offset-4 hover:text-ink" onClick={() => close()}>
                Close
              </button>
            </div>
            <ShopFilterFields filters={filters} onChange={onChange} />
            {active && onClear ? (
              <button type="button" className="mt-4 text-sm text-muted underline underline-offset-4 hover:text-ink" onClick={() => onClear()}>
                Clear filters
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  )
}