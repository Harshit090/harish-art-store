export type Env = {
  RAZORPAY_KEY_ID?: string
  RAZORPAY_KEY_SECRET?: string
  RAZORPAY_WEBHOOK_SECRET?: string
  RESEND_API_KEY?: string
  LEAD_EMAIL?: string
  LEAD_FROM?: string
  TURNSTILE_SECRET?: string
  ADMIN_PASSWORD?: string
  MEDIA?: {
    get(key: string): Promise<string | null>
    put(key: string, value: string): Promise<unknown>
  }
  IMAGES?: {
    get(key: string): Promise<{ arrayBuffer(): Promise<ArrayBuffer> } | null>
    put(key: string, value: ArrayBuffer, options?: { httpMetadata?: { contentType?: string } }): Promise<unknown>
    delete(key: string): Promise<unknown>
  }
  ASSETS: { fetch: (input: Request) => Promise<Response> }
}

export type PagesFunction = (context: {
  request: Request
  env: Env
  next: () => Promise<Response>
  params: Record<string, string | string[]>
}) => Response | Promise<Response>
