interface ImportMetaEnv {
  readonly VITE_TURNSTILE_SITE_KEY?: string
  readonly VITE_CF_ANALYTICS_TOKEN?: string
}

type RazorpaySuccess = {
  razorpay_order_id: string
  razorpay_payment_id: string
  razorpay_signature: string
}

type RazorpayOptions = {
  key: string
  amount: number
  currency: string
  name: string
  description: string
  order_id: string
  prefill?: { name?: string; contact?: string }
  theme?: { color?: string }
  handler?: (response: RazorpaySuccess) => void
  modal?: { ondismiss?: () => void }
}

interface Window {
  Razorpay?: new (options: RazorpayOptions) => { open: () => void }
  turnstile?: {
    render: (el: string | HTMLElement, options: Record<string, unknown>) => string
    execute: (id: string) => void
  }
}
