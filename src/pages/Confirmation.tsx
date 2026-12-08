import { Link, useSearchParams } from "react-router-dom"
import { Seo } from "../components/ui/Seo.tsx"

export default function Confirmation() {
  const [params] = useSearchParams()
  const order = params.get("order")
  return (
    <>
      <Seo title="Order received" description="Your Razorpay test payment was verified." path="/order/confirmation" />
      <div className="mx-auto max-w-3xl px-5 py-20">
        <p className="text-xs uppercase tracking-[0.22em] text-copper">Payment</p>
        <h1 className="mt-3 font-serif text-5xl">{order ? "We've got the payment." : "We're checking the payment."}</h1>
        <p className="mt-4 text-lg text-muted">
          {order
            ? `Order ${order}. If we need anything else, we'll message you on WhatsApp.`
            : "If you closed the window, Razorpay still tells us when a payment is captured."}
        </p>
        <Link to="/" className="mt-8 inline-flex underline">
          Back home
        </Link>
      </div>
    </>
  )
}
