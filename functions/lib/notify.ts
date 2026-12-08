import type { Env } from "../env.ts"

export async function notify(env: Env, subject: string, text: string) {
  if (!env.RESEND_API_KEY || !env.LEAD_EMAIL) return { delivered: false }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      authorization: `Bearer ${env.RESEND_API_KEY}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      from: env.LEAD_FROM || "Harish Collection <onboarding@resend.dev>",
      to: [env.LEAD_EMAIL],
      subject,
      text,
    }),
  })
  return { delivered: res.ok }
}
