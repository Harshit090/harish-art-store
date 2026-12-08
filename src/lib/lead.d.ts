export type LeadContext = {
  occasions: string[]
  budgets: string[]
  timelines: string[]
  interestsFor: (occasion: string) => string[]
  product: (id: string) => { id: string; variants?: { id: string; label: string }[] } | undefined
}

export type Lead = {
  phone: string
  occasion: string
  interests: string[]
  budget: string
  timeline: string
  sourcePage: string
  productId: string
  variant: string
}

export function parseLead(
  body: unknown,
  ctx: LeadContext,
): { ok: true; value: Lead } | { ok: false; error: string }
