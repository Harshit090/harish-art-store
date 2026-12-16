import { useEffect, useRef, useState } from "react"
import { Link, useLocation, useParams } from "react-router-dom"
import { site } from "../data/site.ts"
import { interestLabel, isEnquiryOccasion } from "../lib/enquiry.ts"
import { useSiteCatalog } from "../components/site-catalog.tsx"
import { ContactFlow } from "../components/contact/ContactFlow.tsx"
import { CheckoutButton } from "../components/shop/CheckoutButton.tsx"
import { ProductImage } from "../components/shop/ProductImage.tsx"
import { SoldOutBadge } from "../components/shop/SoldOutBadge.tsx"
import { productOutOfStock } from "../lib/catalog-filters.js"
import { Seo } from "../components/ui/Seo.tsx"

export default function Product() {
  const { id = "" } = useParams()
  const location = useLocation()
  const handed = location.state as { variant?: string; quantity?: number } | null
  const { productById, loading } = useSiteCatalog()
  const product = productById(id)
  const [variant, setVariant] = useState(handed?.variant ?? "")
  const quantity = handed?.quantity && handed.quantity > 0 ? handed.quantity : 1
  const [open, setOpen] = useState(false)
  const [hint, setHint] = useState("")
  if (loading) {
    return <p className="mx-auto max-w-6xl px-5 py-20 text-muted">Loading…</p>
  }
  if (!product) {
    return (
      <>
        <Seo title="Gift not found" description="This gift isn't in the Harish Collection list." path={`/shop/${id}`} />
        <div className="mx-auto max-w-6xl px-5 py-20">
          <h1 className="font-serif text-5xl">That gift isn't listed.</h1>
          <Link to="/shop" className="mt-6 inline-flex underline">
            Back to gifts
          </Link>
        </div>
      </>
    )
  }
  const label = interestLabel(product)
  const occasion = product.occasions.find((item) => isEnquiryOccasion(item)) ?? "other"
  const soldOut = productOutOfStock(product)
  return (
    <>
      <Seo
        title={label}
        description={product.summary}
        path={`/shop/${product.id}`}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: label,
          description: product.summary,
          brand: site.collection,
          ...(product.pricePaise
            ? { offers: { "@type": "Offer", priceCurrency: "INR", price: (product.pricePaise / 100).toFixed(2) } }
            : {}),
        }}
      />
      <article className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-2">
        <div className={`relative ${soldOut ? "grayscale-[0.35] opacity-90" : ""}`}>
          <ProductImage product={product} className="aspect-[4/5]" />
          {soldOut ? <SoldOutBadge className="absolute left-4 top-4" /> : null}
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-copper">{product.edition ? `${product.edition} edition` : "Harish Collection"}</p>
          <h1 className="mt-3 font-serif text-4xl sm:text-5xl">{label}</h1>
          {soldOut ? <p className="mt-3 text-muted">This item is sold out.</p> : null}
          <p className="mt-4 text-lg text-muted">{product.summary}</p>
          {product.edition ? (
            <p className="mt-4 text-sm">
              This name is from the studio notes. It is a trademark, and it should not be sold until licensing is confirmed.
            </p>
          ) : null}
          {product.variants ? (
            <div className="mt-6 flex gap-2">
              {product.variants.map((item) => (
                <button key={item.id} type="button" aria-pressed={variant === item.label} className={`px-4 py-2 ${variant === item.label ? "bg-emerald-700 text-bg" : "bg-band"}`} onClick={() => setVariant(item.label)}>
                  {item.label}
                </button>
              ))}
            </div>
          ) : null}
          {product.purchaseMode === "razorpay" ? (
            <CheckoutButton
              product={product}
              quantity={quantity}
              variantId={product.variants?.find((item) => item.label === variant)?.id}
              disabled={soldOut}
            />
          ) : (
            <div className="mt-8">
              {hint ? <p className="mb-3 text-sm">{hint}</p> : null}
              <button
                type="button"
                className="bg-emerald-700 px-6 py-3 text-bg hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-40"
                disabled={soldOut}
                onClick={() => {
                  if (product.variants?.length && !variant) {
                    setHint("Choose a size first.")
                    return
                  }
                  setHint("")
                  setOpen(true)
                }}
              >
                Customize on WhatsApp
              </button>
            </div>
          )}
        </div>
      </article>
      {open ? (
        <CustomizeDialog
          onClose={() => setOpen(false)}
          preset={{ occasion, interests: [label], productId: product.id, variant }}
        />
      ) : null}
    </>
  )
}

function CustomizeDialog({
  onClose,
  preset,
}: {
  onClose: () => void
  preset: { occasion: string; interests: string[]; productId: string; variant: string }
}) {
  const ref = useRef<HTMLDialogElement>(null)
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
      <ContactFlow preset={preset} onDone={onClose} />
    </dialog>
  )
}
