import { useEffect, useLayoutEffect, useMemo, useRef, useState, type TransitionEvent } from "react"
import { useNavigate } from "react-router-dom"
import type { CatalogProduct, Tone } from "../../data/types.ts"
import { useNarrowViewport } from "../../hooks/useMediaQuery.ts"
import { useReducedMotion } from "../../hooks/useReducedMotion.ts"
import { useCart } from "./cart-context.tsx"
import { interestLabel, isEnquiryOccasion } from "../../lib/enquiry.ts"
import { inr } from "../../lib/format.ts"
import { afterClose, closedPanel, pickProduct, type Panel } from "../../lib/catalog-motion.js"
import { ContactFlow } from "../contact/ContactFlow.tsx"
import { shopGroups } from "../../data/shop-groups.ts"
import { filterShopProducts, maxOrderQty, productInShopGroup, productOutOfStock, type ShopProductFilters } from "../../lib/catalog-filters.js"
import { browseEase, browseSlideMs } from "../../lib/browse-motion.ts"
import { ProductImage } from "./ProductImage.tsx"
import { ShopFilterMenu } from "./ShopFilterMenu.tsx"
import { SoldOutBadge } from "./SoldOutBadge.tsx"

export { shopGroups } from "../../data/shop-groups.ts"

const ease = browseEase
const pageMs = browseSlideMs
const slideMs = 760
const closeMs = 480
const openMs = 600
const maxQty = 5

function wash(tone: Tone) {
  if (tone === "green") return "color-mix(in srgb, rgb(var(--emerald-500-rgb)) 35%, var(--bg))"
  const token = tone === "tan" ? "--tan-rgb" : tone === "sage" ? "--sage-rgb" : "--band-rgb"
  return `rgb(var(${token}))`
}

function columns() {
  if (window.matchMedia("(min-width: 1024px)").matches) return 3
  if (window.matchMedia("(min-width: 768px)").matches) return 2
  return 1
}

function rowsOf<T>(list: T[], cols: number) {
  const rows: T[][] = []
  for (let i = 0; i < list.length; i += cols) rows.push(list.slice(i, i + cols))
  return rows
}

function priceLabel(product: CatalogProduct, qty: number) {
  if (product.purchaseMode === "razorpay" && product.pricePaise) return inr(product.pricePaise * qty)
  return "Made to order"
}

export function CatalogBoard({
  products,
  category,
  onCategory,
  shopFilters,
  onShopFiltersChange,
  onClearFilters,
}: {
  products: CatalogProduct[]
  category: string
  onCategory: (id: string) => void
  shopFilters: ShopProductFilters
  onShopFiltersChange: (next: ShopProductFilters) => void
  onClearFilters?: () => void
}) {
  const reduced = useReducedMotion()
  const narrow = useNarrowViewport()
  const [panel, setPanel] = useState<Panel>(closedPanel())
  const [grown, setGrown] = useState(true)
  const [glide, setGlide] = useState(false)
  const [cols, setCols] = useState(columns)
  const { addLine } = useCart()
  const [note, setNote] = useState("")
  const [enquiry, setEnquiry] = useState<CatalogProduct | null>(null)
  const [qty, setQty] = useState(1)
  const [variants, setVariants] = useState<Record<string, number>>({})
  const booted = useRef(false)
  const colsRef = useRef(cols)
  const navigate = useNavigate()
  const buyerProducts = useMemo(() => filterShopProducts(products, shopFilters), [products, shopFilters])
  const filtersHideAll = products.length > 0 && buyerProducts.length === 0

  useEffect(() => {
    const apply = () => setCols(columns())
    const wide = window.matchMedia("(min-width: 1024px)")
    const mid = window.matchMedia("(min-width: 768px)")
    wide.addEventListener("change", apply)
    mid.addEventListener("change", apply)
    return () => {
      wide.removeEventListener("change", apply)
      mid.removeEventListener("change", apply)
    }
  }, [])

  useEffect(() => setGlide(true), [])

  useEffect(() => {
    if (panel.mode !== "rise") return
    let cancelled = false
    let inner = 0
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => {
        if (!cancelled) setGrown(true)
      })
    })
    return () => {
      cancelled = true
      cancelAnimationFrame(outer)
      cancelAnimationFrame(inner)
    }
  }, [panel.mode, panel.openId])

  useEffect(() => {
    setQty(1)
    setNote("")
  }, [panel.openId])

  useEffect(() => {
    if (!panel.openId) return
    const product = buyerProducts.find((item) => item.id === panel.openId)
    if (!product) return
    const cap = maxOrderQty(product, maxQty)
    setQty((value) => Math.min(Math.max(1, value), cap))
  }, [panel.openId, buyerProducts])

  useEffect(() => {
    if (booted.current) return
    const visible = buyerProducts.filter((product) => productInShopGroup(product, category))
    const row = rowsOf(visible, cols)[0]
    if (!row) return
    booted.current = true
    setPanel({ ...closedPanel(), openId: row[0].id, rowKey: row.map((item) => item.id).join("|") })
  }, [buyerProducts, category, cols])

  useEffect(() => {
    if (colsRef.current === cols) return
    colsRef.current = cols
    setPanel(closedPanel())
  }, [cols])

  const seenCategory = useRef(category)
  useEffect(() => {
    if (seenCategory.current === category) return
    seenCategory.current = category
    setPanel(closedPanel())
  }, [category])

  function select(id: string) {
    if (id === category) return
    onCategory(id)
  }

  function rise(openId: string, rowKey: string) {
    setGrown(false)
    setPanel({ ...closedPanel(), openId, rowKey, mode: "rise" })
  }

  function pick(item: CatalogProduct, row: CatalogProduct[]) {
    if (panel.mode !== "idle") return
    const next = pickProduct(panel, item.id, row.map((entry) => entry.id), reduced)
    if (next.mode === "rise") rise(next.openId, next.rowKey)
    else setPanel(next)
  }

  function onHeightEnd(event: TransitionEvent<HTMLDivElement>) {
    if (event.propertyName !== "height" || event.target !== event.currentTarget) return
    if (panel.mode === "shut") {
      const next = afterClose(panel)
      if (next.mode === "rise") rise(next.openId, next.rowKey)
      else setPanel(closedPanel())
      return
    }
    if (panel.mode === "rise") setPanel({ ...panel, mode: "idle" })
  }

  function onSlideEnd(event: TransitionEvent<HTMLDivElement>) {
    if (panel.mode !== "slide" || event.propertyName !== "transform" || event.target !== event.currentTarget) return
    setPanel({ ...panel, leavingId: "", mode: "idle" })
  }

  function add(product: CatalogProduct) {
    const variant = product.variants?.[variants[product.id] ?? 0]
    addLine({
      productId: product.id,
      name: product.name,
      variantId: variant?.id,
      variantLabel: variant?.label,
      qty,
      purchaseMode: product.purchaseMode,
      pricePaise: product.pricePaise,
      imageUrl: product.imageUrl,
      tone: product.tone,
      edition: product.edition,
    })
    setNote(`Added ${qty}${variant?.label ? ` · ${variant.label}` : ""}`)
  }

  function buy(product: CatalogProduct) {
    const variant = product.variants?.[variants[product.id] ?? 0]
    if (product.purchaseMode === "razorpay" && product.pricePaise) {
      navigate(`/shop/${product.id}`, { state: { variant: variant?.label ?? "", quantity: qty } })
      return
    }
    setEnquiry(product)
  }

  const index = Math.max(0, shopGroups.findIndex((item) => item.id === category))
  const pageCount = shopGroups.length
  const trackRef = useRef<HTMLDivElement>(null)
  const [frameHeight, setFrameHeight] = useState<number | null>(null)

  useLayoutEffect(() => {
    if (narrow) {
      setFrameHeight(null)
      return
    }
    const track = trackRef.current
    const page = track?.querySelector<HTMLElement>(`[data-category="${category}"]`)
    if (!page) return
    const apply = () => setFrameHeight(page.offsetHeight)
    apply()
    const observer = new ResizeObserver(apply)
    observer.observe(page)
    return () => observer.disconnect()
  }, [category, buyerProducts, cols, narrow])

  const pageProps = {
    products: buyerProducts,
    cols,
    grown,
    variants,
    qty,
    note,
    onPick: pick,
    onVariant: (id: string, index: number) => setVariants((current) => ({ ...current, [id]: index })),
    onQty: setQty,
    onAdd: add,
    onBuy: buy,
    onHeightEnd,
    onSlideEnd,
    narrow,
    stripClip: narrow ? 480 : 220,
  }

  return (
    <div>
      {filtersHideAll ? (
        <p className="scroll-mt-below-header mx-auto max-w-6xl px-5 pb-2 pt-2 text-center text-muted">
          No gifts match these filters.{" "}
          {onClearFilters ? (
            <button type="button" className="underline underline-offset-4" onClick={onClearFilters}>
              Clear filters
            </button>
          ) : null}
        </p>
      ) : null}
      <div className="grid">
        <div className="col-start-1 row-start-1 min-w-0">
          {narrow ? (
            <CatalogPage {...pageProps} categoryId={category} panel={panel} width="100%" live />
          ) : (
            <div className="overflow-hidden" style={frameHeight != null ? { height: frameHeight } : undefined}>
              <div
                ref={trackRef}
                className="flex items-start"
                style={{
                  width: `${pageCount * 100}%`,
                  transform: `translateX(-${index * (100 / pageCount)}%)`,
                  transition: glide && !reduced ? `transform ${pageMs}ms ${ease}` : "none",
                }}
              >
                {shopGroups.map((group) => (
                  <CatalogPage key={group.id} {...pageProps} categoryId={group.id} panel={panel} width={`${100 / pageCount}%`} live={group.id === category} />
                ))}
              </div>
            </div>
          )}
        </div>
        <div className="site-sticky-below-header z-30 col-start-1 row-start-1 flex justify-center self-start px-2 py-1.5 md:px-5 md:py-2">
          <ShopFilterMenu
            toolbar={<CategoryRail active={category} onSelect={select} />}
            filters={shopFilters}
            onChange={onShopFiltersChange}
            onClear={onClearFilters}
          />
        </div>
      </div>
      {enquiry ? (
        <EnquiryDialog
          product={enquiry}
          variant={enquiry.variants?.[variants[enquiry.id] ?? 0]?.label}
          quantity={qty}
          onClose={() => setEnquiry(null)}
        />
      ) : null}
    </div>
  )
}

function CategoryRail({ active, onSelect }: { active: string; onSelect: (id: string) => void }) {
  const reduced = useReducedMotion()
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  const [bubble, setBubble] = useState({ x: 0, w: 0 })
  const [glide, setGlide] = useState(false)

  useLayoutEffect(() => {
    const index = shopGroups.findIndex((item) => item.id === active)
    const node = buttons.current[index]
    if (!node) return
    setBubble({ x: node.offsetLeft, w: node.offsetWidth })
  }, [active])

  useEffect(() => setGlide(true), [])

  return (
    <div className="min-w-0 max-md:flex-1 max-md:overflow-visible md:max-w-[min(100%,calc(100vw-6.5rem))] md:overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div className="relative mx-auto flex h-10 w-full min-w-0 items-center justify-between gap-0.5 rounded-full border border-bg/70 bg-bg/30 p-1 backdrop-blur-xl max-md:gap-0 max-md:px-1 md:w-max md:justify-start md:gap-1">
        <span
          aria-hidden="true"
          className="absolute bottom-1 top-1 rounded-full bg-bg/70 backdrop-blur-xl max-md:bottom-0.5 max-md:top-0.5"
          style={{
            width: bubble.w,
            transform: `translateX(${bubble.x}px)`,
            transition: glide && !reduced ? `transform ${pageMs}ms ${ease}, width ${pageMs}ms ${ease}` : "none",
          }}
        />
        {shopGroups.map((item, index) => {
          const on = item.id === active
          return (
            <button
              key={item.id}
              ref={(node) => {
                buttons.current[index] = node
              }}
              type="button"
              aria-pressed={on}
              onClick={() => onSelect(item.id)}
              className="relative flex h-full min-h-0 shrink-0 items-center justify-center rounded-full px-1.5 text-xs leading-none text-ink max-md:flex-1 max-md:px-1 max-md:text-center md:px-4 md:py-1.5 md:text-sm"
            >
              {item.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function CatalogPage({
  products,
  categoryId,
  panel,
  cols,
  grown,
  width,
  live,
  variants,
  qty,
  note,
  onPick,
  onVariant,
  onQty,
  onAdd,
  onBuy,
  onHeightEnd,
  onSlideEnd,
  stripClip,
}: {
  products: CatalogProduct[]
  categoryId: string
  panel: Panel
  cols: number
  grown: boolean
  width: string
  live: boolean
  variants: Record<string, number>
  qty: number
  note: string
  onPick: (item: CatalogProduct, row: CatalogProduct[]) => void
  onVariant: (id: string, index: number) => void
  onQty: (qty: number) => void
  onAdd: (product: CatalogProduct) => void
  onBuy: (product: CatalogProduct) => void
  onHeightEnd: (event: TransitionEvent<HTMLDivElement>) => void
  onSlideEnd: (event: TransitionEvent<HTMLDivElement>) => void
  stripClip: number
  narrow?: boolean
}) {
  const group = shopGroups.find((item) => item.id === categoryId)
  const list = products.filter((product) => productInShopGroup(product, categoryId))
  const lead = list[0]
  const rows = rowsOf(list, cols)
  return (
    <section data-category={categoryId} className="shrink-0 self-start" style={{ width }}>
      {lead && group ? (
        <div
          style={{
            background: `linear-gradient(to bottom, ${wash(lead.tone)} 0px, ${wash(lead.tone)} 240px, var(--bg) 680px)`,
          }}
        >
          <div className="mx-auto grid max-w-6xl items-center gap-8 px-5 pb-10 pt-[4.75rem] md:grid-cols-[minmax(180px,42%)_minmax(0,1fr)] md:px-8 md:pt-[5.25rem]">
            <div>
              <ProductImage product={lead} className="aspect-[4/3] rounded-lg" />
              <p className="mt-2 text-sm text-muted">{interestLabel(lead)}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-copper">Category</p>
              <h1 className="mt-2 font-serif text-4xl text-ink">{group.label}</h1>
              <p className="mt-3 max-w-xl text-lg text-muted">{group.blurb}</p>
            </div>
          </div>
          <div className="mx-auto flex max-w-6xl flex-col gap-10 px-5 pb-16 md:px-8">
            {rows.map((row) => {
              const key = row.map((item) => item.id).join("|")
              const openHere = panel.openId !== "" && panel.rowKey === key
              const current = list.find((item) => item.id === panel.openId)
              const leaving = list.find((item) => item.id === panel.leavingId) ?? null
              const clip = !openHere || panel.mode === "shut" || (panel.mode === "rise" && !grown) ? 0 : stripClip
              const ms = panel.mode === "shut" ? closeMs : openMs
              return (
                <div key={key}>
                  <div className={`grid gap-8 ${cols === 3 ? "grid-cols-3" : cols === 2 ? "grid-cols-2" : "grid-cols-1"}`}>
                    {row.map((item) => {
                      const open = item.id === panel.openId
                      const variant = item.variants?.[variants[item.id] ?? 0]
                      const soldOut = productOutOfStock(item)
                      return (
                        <button
                          key={item.id}
                          type="button"
                          aria-expanded={open}
                          onClick={() => live && onPick(item, row)}
                          className={`overflow-hidden rounded-lg bg-bg text-left ${soldOut ? "opacity-85" : ""}`}
                        >
                          <span className={`relative block ${soldOut ? "grayscale-[0.35]" : ""}`}>
                            <ProductImage product={item} className="aspect-[4/3] w-full rounded-none" />
                            {soldOut ? <SoldOutBadge className="absolute left-3 top-3" /> : null}
                          </span>
                          <span className="block px-3.5 pb-4 pt-3">
                            <span className="block font-serif text-xl text-ink">{interestLabel(item)}</span>
                            <span className="mt-1 block text-sm text-muted">
                              {priceLabel(item, 1)}
                              {variant ? ` · ${variant.label}` : ""}
                              {soldOut ? " · Sold out" : ""}
                            </span>
                          </span>
                        </button>
                      )
                    })}
                  </div>
                  {openHere && current ? (
                    <div
                      onTransitionEnd={live ? onHeightEnd : undefined}
                      className="w-full"
                      style={{
                        height: clip,
                        overflow: "hidden",
                        opacity: panel.mode === "shut" || (panel.mode === "rise" && !grown) ? 0 : 1,
                        transition: `height ${ms}ms ${ease}, opacity ${ms}ms ${ease}`,
                      }}
                    >
                      <div className="pt-5" style={{ pointerEvents: panel.mode === "idle" ? "auto" : "none" }}>
                        <StripScroller
                          key={panel.mode === "slide" ? `${panel.leavingId}>${panel.openId}` : panel.openId}
                          current={current}
                          leaving={panel.mode === "slide" ? leaving : null}
                          dir={panel.dir}
                          variants={variants}
                          qty={qty}
                          note={note}
                          onVariant={onVariant}
                          onQty={onQty}
                          onAdd={onAdd}
                          onBuy={onBuy}
                          onDone={onSlideEnd}
                        />
                      </div>
                    </div>
                  ) : null}
                </div>
              )
            })}
          </div>
        </div>
      ) : (
        <p className="mx-auto max-w-6xl px-5 py-16 text-muted">Nothing in this category yet.</p>
      )}
    </section>
  )
}

function StripScroller({
  current,
  leaving,
  dir,
  variants,
  qty,
  note,
  onVariant,
  onQty,
  onAdd,
  onBuy,
  onDone,
}: {
  current: CatalogProduct
  leaving: CatalogProduct | null
  dir: 1 | -1
  variants: Record<string, number>
  qty: number
  note: string
  onVariant: (id: string, index: number) => void
  onQty: (qty: number) => void
  onAdd: (product: CatalogProduct) => void
  onBuy: (product: CatalogProduct) => void
  onDone: (event: TransitionEvent<HTMLDivElement>) => void
}) {
  const [x, setX] = useState(leaving ? (dir === 1 ? "0%" : "-50%") : "0%")

  useEffect(() => {
    if (!leaving) return
    const end = dir === 1 ? "-50%" : "0%"
    let cancelled = false
    let inner = 0
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => {
        if (!cancelled) setX(end)
      })
    })
    return () => {
      cancelled = true
      cancelAnimationFrame(outer)
      cancelAnimationFrame(inner)
    }
  }, [leaving, dir, current.id])

  const pair = !leaving ? [current] : dir === 1 ? [leaving, current] : [current, leaving]
  return (
    <div
      onTransitionEnd={onDone}
      className="flex"
      style={{
        width: leaving ? "200%" : "100%",
        transform: `translateX(${x})`,
        transition: leaving ? `transform ${slideMs}ms ${ease}` : "none",
      }}
    >
      {pair.map((item) => (
        <div key={item.id} className="shrink-0" style={{ width: leaving ? "50%" : "100%" }}>
          <StripFace
            product={item}
            variantIndex={variants[item.id] ?? 0}
            qty={qty}
            note={item.id === current.id ? note : ""}
            onVariant={(index) => onVariant(item.id, index)}
            onQty={onQty}
            onAdd={() => onAdd(item)}
            onBuy={() => onBuy(item)}
          />
        </div>
      ))}
    </div>
  )
}

function StripFace({
  product,
  variantIndex,
  qty,
  note,
  onVariant,
  onQty,
  onAdd,
  onBuy,
}: {
  product: CatalogProduct
  variantIndex: number
  qty: number
  note: string
  onVariant: (index: number) => void
  onQty: (qty: number) => void
  onAdd: () => void
  onBuy: () => void
}) {
  const variants = product.variants ?? []
  const count = variants.length
  const variant = variants[variantIndex] ?? variants[0]
  const label = interestLabel(product)
  const soldOut = productOutOfStock(product)
  const orderMax = maxOrderQty(product, maxQty)

  function step(delta: number) {
    if (count < 2) return
    onVariant((variantIndex + delta + count) % count)
  }

  return (
    <div className="grid h-auto grid-cols-1 gap-0 overflow-hidden rounded-lg bg-band max-md:pb-4 md:h-[200px] md:grid-cols-[minmax(140px,220px)_minmax(0,1fr)_minmax(150px,220px)]">
      <div className={`relative min-h-[10rem] min-w-0 overflow-hidden md:h-full ${soldOut ? "grayscale-[0.35]" : ""}`}>
        <ProductImage product={product} className="h-full min-h-[10rem] w-full rounded-none md:min-h-0" />
        {soldOut ? <SoldOutBadge className="absolute left-3 top-3 z-10" /> : null}
        {count > 1 ? (
          <>
            <button type="button" aria-label="Previous style" className="absolute left-2 top-1/2 -translate-y-1/2 rounded-lg bg-bg px-2 py-1" onClick={() => step(-1)}>
              ‹
            </button>
            <button type="button" aria-label="Next style" className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg bg-bg px-2 py-1" onClick={() => step(1)}>
              ›
            </button>
            <p className="absolute bottom-2 left-2 right-2 text-center text-sm">
              {variant?.label} · {variantIndex + 1}/{count}
            </p>
          </>
        ) : null}
      </div>
      <div className="min-w-0 overflow-auto px-4 py-3">
        <h2 className="font-serif text-xl text-ink">{label}</h2>
        <p className="mt-1 text-sm text-muted">{product.summary}</p>
        {product.edition ? <p className="mt-2 text-sm">This name needs a licence before it is sold.</p> : null}
      </div>
      <div className="flex min-w-0 flex-col gap-2 px-3 py-3">
        <p className="font-serif text-2xl">{priceLabel(product, qty)}</p>
        <div className="flex items-center gap-2">
          <button type="button" aria-label="Fewer" className="rounded-lg bg-bg px-2 py-1 disabled:opacity-40" disabled={soldOut} onClick={() => onQty(Math.max(1, qty - 1))}>
            −
          </button>
          <span>{qty}</span>
          <button type="button" aria-label="More" className="rounded-lg bg-bg px-2 py-1 disabled:opacity-40" disabled={soldOut} onClick={() => onQty(Math.min(orderMax, qty + 1))}>
            +
          </button>
        </div>
        {soldOut ? <p className="text-sm text-muted">Out of stock</p> : null}
        <div className="flex flex-wrap gap-2">
          <button type="button" className="rounded-lg bg-emerald-700 px-3 py-2 text-sm text-bg hover:bg-emerald-500 disabled:opacity-40" disabled={soldOut} onClick={onAdd}>
            Add to cart
          </button>
          <button type="button" className="rounded-lg bg-ink px-3 py-2 text-sm text-bg disabled:opacity-40" disabled={soldOut} onClick={onBuy}>
            {product.purchaseMode === "razorpay" && product.pricePaise ? "Buy now" : "Order"}
          </button>
        </div>
        {note ? <p className="text-sm text-muted">{note}</p> : null}
      </div>
    </div>
  )
}

function EnquiryDialog({
  product,
  variant,
  quantity,
  onClose,
}: {
  product: CatalogProduct
  variant?: string
  quantity: number
  onClose: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const label = interestLabel(product)
  const occasion = product.occasions.find((item) => isEnquiryOccasion(item)) ?? "other"
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    dialog.showModal()
    return () => {
      if (dialog.open) dialog.close()
    }
  }, [])
  return (
    <dialog ref={ref} className="bg-bg p-5 text-ink" onClose={onClose}>
      <button type="button" className="mb-4" onClick={onClose}>
        Close
      </button>
      <ContactFlow
        preset={{
          occasion,
          interests: [label],
          productId: product.id,
          variant: [variant, quantity > 1 ? `× ${quantity}` : ""].filter(Boolean).join(" "),
        }}
        onDone={onClose}
      />
    </dialog>
  )
}
