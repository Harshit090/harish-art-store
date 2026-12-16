import type { CSSProperties } from "react"
import { useEffect, useId, useRef } from "react"
import { Link, useLocation } from "react-router-dom"
import { cartSubtotalPaise, type CartLine } from "../../lib/cart.ts"
import { interestLabel } from "../../lib/enquiry.ts"
import { inr } from "../../lib/format.ts"
import { cartWhatsAppText, whatsappHref } from "../../lib/whatsapp.ts"
import { ProductImage } from "./ProductImage.tsx"
import { useCart } from "./cart-context.tsx"

const cartIconStyle = {
  "--cart-size": "44px",
  "--cart-badge-bg": "rgb(var(--emerald-500-rgb))",
  "--cart-badge-ring": "rgb(var(--bg-rgb))",
} as CSSProperties

function linePrice(line: CartLine) {
  if (line.purchaseMode === "razorpay" && line.pricePaise) return inr(line.pricePaise * line.qty)
  return "Made to order"
}

function CartLineCard({
  line,
  onQty,
  onRemove,
  onClose,
}: {
  line: CartLine
  onQty: (qty: number) => void
  onRemove: () => void
  onClose: () => void
}) {
  const title = interestLabel(line)
  const detail = [line.variantLabel, line.purchaseMode === "razorpay" ? null : "Made to order"].filter(Boolean).join(" · ")

  return (
    <li className="mx-3 my-2 rounded-lg bg-band p-3">
      <div className="grid grid-cols-[4rem_minmax(0,1fr)_auto] items-start gap-3">
        <div className="h-16 w-16 shrink-0 overflow-hidden">
          <ProductImage product={line} variant="thumb" className="h-16 w-16" />
        </div>
        <div className="min-w-0">
          <p className="truncate font-serif text-base leading-snug text-ink">{title}</p>
          {detail ? <p className="mt-0.5 text-xs text-muted">{detail}</p> : null}
        </div>
        <p className="shrink-0 font-serif text-lg text-ink">{linePrice(line)}</p>
      </div>
      <div className="mt-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label={`Fewer ${title}`}
            className="rounded-lg bg-bg px-2 py-1 text-sm text-ink"
            onClick={() => onQty(line.qty - 1)}
          >
            −
          </button>
          <span className="min-w-[1.25rem] text-center text-sm tabular-nums">{line.qty}</span>
          <button
            type="button"
            aria-label={`More ${title}`}
            className="rounded-lg bg-bg px-2 py-1 text-sm text-ink"
            onClick={() => onQty(line.qty + 1)}
          >
            +
          </button>
        </div>
        <div className="flex items-center gap-3">
          <button type="button" className="text-xs text-muted hover:text-ink" onClick={onRemove}>
            Remove
          </button>
          <Link to={`/shop/${line.productId}`} className="text-xs text-emerald-500 hover:text-emerald-700" onClick={onClose}>
            View
          </Link>
        </div>
      </div>
    </li>
  )
}

export function CartMenu() {
  const { lines, count, open, toggleOpen, setOpen, removeLine, setQty, clear } = useCart()
  const panelId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const location = useLocation()
  const subtotal = cartSubtotalPaise(lines)
  const piecesLabel = count === 1 ? "1 piece" : `${count} pieces`

  useEffect(() => {
    setOpen(false)
  }, [location.pathname, location.hash, setOpen])

  useEffect(() => {
    if (!open) return
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }
    function onPointer(event: MouseEvent) {
      const root = rootRef.current
      if (!root?.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener("keydown", onKey)
    document.addEventListener("pointerdown", onPointer)
    return () => {
      document.removeEventListener("keydown", onKey)
      document.removeEventListener("pointerdown", onPointer)
    }
  }, [open, setOpen])

  const label = count === 0 ? "Cart, empty" : `Cart, ${count} ${count === 1 ? "item" : "items"}`

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        className={`inline-flex shrink-0 items-center justify-center rounded-control transition-shadow ${open ? "ring-2 ring-emerald-500/30" : ""}`}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={label}
        onClick={() => toggleOpen()}
      >
        <cart-box-icon count={count} style={cartIconStyle} />
      </button>
      {open ? (
        <>
          <div
            className="fixed inset-0 z-40 bg-ink/15 md:hidden"
            aria-hidden
            onClick={() => setOpen(false)}
          />
          <div
            id={panelId}
            className="page-enter fixed left-4 right-4 top-[calc(env(safe-area-inset-top,0px)+4.25rem)] z-50 flex max-h-[min(85dvh,calc(100dvh-env(safe-area-inset-top)-5rem))] w-auto flex-col overflow-hidden rounded-card border border-ink/10 bg-bg shadow-[0_16px_48px_rgb(var(--ink-rgb)/0.14)] md:absolute md:left-auto md:right-0 md:top-[calc(100%+0.5rem)] md:max-h-none md:w-[28rem]"
            role="dialog"
            aria-label="Your cart"
          >
            <div className="flex items-start justify-between gap-3 border-b border-ink/10 bg-band px-5 py-4">
              <div>
                <p className="font-serif text-xl text-ink">Your cart</p>
                <p className="mt-0.5 text-xs text-muted">{lines.length === 0 ? "Empty for now" : piecesLabel}</p>
              </div>
              <button
                type="button"
                className="rounded-control border border-ink/10 bg-bg px-2.5 py-1 text-xs text-muted hover:text-ink"
                onClick={() => setOpen(false)}
              >
                Close
              </button>
            </div>
            {lines.length === 0 ? (
              <div className="px-5 py-10 text-center">
                <p className="text-sm text-muted">Nothing in the cart yet.</p>
                <Link
                  to="/shop"
                  className="mt-4 inline-block rounded-control bg-emerald-700 px-4 py-2 text-sm text-bg hover:bg-emerald-500"
                  onClick={() => setOpen(false)}
                >
                  Browse the shop
                </Link>
              </div>
            ) : (
              <>
                <ul className="max-h-[min(50vh,22rem)] overflow-y-auto px-1 py-2">
                  {lines.map((line) => (
                    <CartLineCard
                      key={line.lineId}
                      line={line}
                      onQty={(qty) => setQty(line.lineId, qty)}
                      onRemove={() => removeLine(line.lineId)}
                      onClose={() => setOpen(false)}
                    />
                  ))}
                </ul>
                <div className="space-y-3 border-t border-ink/10 bg-band px-5 py-4">
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="text-muted">
                      {count} {count === 1 ? "item" : "items"}
                    </span>
                    {subtotal > 0 ? (
                      <span className="font-serif text-lg text-ink">{inr(subtotal)}</span>
                    ) : (
                      <span className="max-w-[12rem] text-right text-xs text-muted">Studio confirms price on WhatsApp</span>
                    )}
                  </div>
                  <a
                    href={whatsappHref(cartWhatsAppText(lines))}
                    className="block rounded-control bg-emerald-700 px-4 py-2.5 text-center text-sm font-medium text-bg hover:bg-emerald-500"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Send cart on WhatsApp
                  </a>
                  <button
                    type="button"
                    disabled
                    title="Multi-item online checkout is coming soon"
                    className="w-full rounded-control border border-ink/15 bg-bg px-4 py-2.5 text-sm text-muted opacity-70"
                  >
                    Checkout (coming soon)
                  </button>
                  <button type="button" className="mx-auto mt-1 block text-xs text-muted hover:text-ink" onClick={() => clear()}>
                    Clear cart
                  </button>
                </div>
              </>
            )}
          </div>
        </>
      ) : null}
    </div>
  )
}