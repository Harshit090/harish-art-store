import type { Env } from "../env.ts"

export async function notify(env: Pick<Env, "RESEND_API_KEY" | "LEAD_EMAIL" | "LEAD_FROM">, subject: string, text: string, to?: string) {
  const recipient = to || env.LEAD_EMAIL
  if (!env.RESEND_API_KEY || !recipient) return { delivered: false }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      authorization: `Bearer ${env.RESEND_API_KEY}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      from: env.LEAD_FROM || "Harish Collection <onboarding@resend.dev>",
      to: [recipient],
      subject,
      text,
    }),
  })
  return { delivered: res.ok }
}
