import { useRef } from "react"

export function useRazorpay() {
  const pending = useRef<Promise<void> | null>(null)

  function load() {
    if (window.Razorpay) return Promise.resolve()
    pending.current ??= new Promise<void>((resolve, reject) => {
      const script = document.createElement("script")
      script.src = "https://checkout.razorpay.com/v1/checkout.js"
      script.async = true
      script.onload = () => resolve()
      script.onerror = () => {
        pending.current = null
        reject(new Error("Checkout failed to load"))
      }
      document.body.appendChild(script)
    })
    return pending.current
  }

  return { load }
}
