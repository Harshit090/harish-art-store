import { useState } from "react"
import { useNavigate } from "react-router-dom"
import type { CatalogProduct } from "../../data/types.ts"
import { inr } from "../../lib/format.ts"
import { isIndianMobile, normalizeIndianMobile } from "../../lib/validation.js"
import { useRazorpay } from "../../hooks/useRazorpay.ts"

const fields = [
  ["name", "Name", "name"],
  ["phone", "Mobile", "tel"],
  ["line1", "Address", "street-address"],
  ["city", "City", "address-level2"],
  ["pincode", "PIN code", "postal-code"],
] as const

export function CheckoutButton({
  product,
  variantId,
  quantity = 1,
  disabled = false,
}: {
  product: CatalogProduct
  variantId?: string
  quantity?: number
  disabled?: boolean
}) {
  const navigate = useNavigate()
  const { load } = useRazorpay()
  const [address, setAddress] = useState({ name: "", phone: "", line1: "", city: "", pincode: "" })
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle")
  const [message, setMessage] = useState("")

  async function buy() {
    if (disabled || status === "loading") return
    if (
      address.name.trim().length < 2 ||
      !isIndianMobile(address.phone) ||
      address.line1.trim().length < 4 ||
      address.city.trim().length < 2 ||
      !/^\d{6}$/.test(address.pincode)
    ) {
      setStatus("error")
      setMessage("Add a name, 10-digit mobile, address, city, and 6-digit PIN code.")
      return
    }
    if (product.variants?.length && !variantId) {
      setStatus("error")
      setMessage("Choose a size.")
      return
    }
    setStatus("loading")
    setMessage("")
    try {
      const res = await fetch("/api/create-order", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          variantId,
          quantity,
          address: { ...address, phone: normalizeIndianMobile(address.phone) },
        }),
      })
      const data = (await res.json()) as { orderId?: string; amount?: number; keyId?: string; error?: string }
      if (!res.ok || !data.orderId || !data.keyId || !data.amount) {
        setStatus("error")
        setMessage(data.error || "Payment could not start.")
        return
      }
      await load()
      const Razorpay = window.Razorpay
      if (!Razorpay) throw new Error("Checkout unavailable")
      const color = getComputedStyle(document.documentElement).getPropertyValue("--emerald-700").trim()
      const checkout = new Razorpay({
        key: data.keyId,
        amount: data.amount,
        currency: "INR",
        name: "Harish Collection",
        description: product.name,
        order_id: data.orderId,
        prefill: { name: address.name, contact: normalizeIndianMobile(address.phone) },
        theme: { color },
        handler: (response) => {
          void fetch("/api/verify-payment", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify(response),
          }).then((verify) => {
            if (!verify.ok) {
              setStatus("error")
              setMessage("Payment may have gone through, but we could not verify it. We'll check and contact you.")
              return
            }
            navigate(`/order/confirmation?order=${encodeURIComponent(response.razorpay_order_id)}`)
          })
        },
        modal: {
          ondismiss: () => {
            setStatus("idle")
            setMessage("Payment window closed.")
          },
        },
      })
      checkout.open()
    } catch {
      setStatus("error")
      setMessage("Payment could not start.")
    }
  }

  return (
    <form
      className="mt-8 grid max-w-md gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        void buy()
      }}
    >
      <p className="font-serif text-3xl">{product.pricePaise ? inr(product.pricePaise) : ""}</p>
      {fields.map(([key, label, autoComplete]) => (
        <label key={key} className="grid gap-1 text-sm">
          {label}
          <input
            name={key}
            autoComplete={autoComplete}
            inputMode={key === "phone" || key === "pincode" ? "numeric" : undefined}
            value={address[key]}
            onChange={(event) => setAddress((current) => ({ ...current, [key]: event.target.value }))}
            className="border border-ink/15 bg-bg px-3 py-2"
            required
          />
        </label>
      ))}
      {message ? (
        <p role="alert" className="text-sm">
          {message}
        </p>
      ) : null}
      <button
        type="submit"
        className="bg-emerald-700 px-6 py-3 text-bg hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-40"
        disabled={disabled || status === "loading"}
        aria-busy={status === "loading"}
      >
        {disabled ? "Sold out" : status === "loading" ? "Opening checkout…" : "Buy now"}
      </button>
    </form>
  )
}
