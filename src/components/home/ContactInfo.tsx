import { useState } from "react"
import { site } from "../../data/site.ts"

export function ContactInfo() {
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(site.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      setCopied(false)
    }
  }

  return (
    <section className="mx-auto max-w-6xl px-5 py-20">
      <p className="text-xs uppercase tracking-[0.22em] text-copper">Visit or contact us</p>
      <h2 className="mt-3 font-serif text-4xl text-ink sm:text-5xl md:text-6xl">Find Harish Collection.</h2>
      <div className="mt-10 grid gap-4 md:grid-cols-3">
        <article className="rounded-card bg-band p-6">
          <h3 className="font-serif text-2xl">Address</h3>
          <p className="mt-3 text-muted">{site.address}</p>
          <a className="mt-4 inline-flex underline underline-offset-4" href={site.mapsUrl} target="_blank" rel="noreferrer">
            Open in Maps
          </a>
        </article>
        <article className="rounded-card bg-band p-6">
          <h3 className="font-serif text-2xl">Phone</h3>
          <a className="mt-3 block" href={`tel:+91${site.phone}`}>
            {site.phoneDisplay}
          </a>
          <a className="mt-2 inline-flex underline underline-offset-4" href={`https://wa.me/${site.whatsappE164}`}>
            WhatsApp
          </a>
        </article>
        <article className="rounded-card bg-band p-6">
          <h3 className="font-serif text-2xl">Email</h3>
          <p className="mt-3 break-all">{site.email}</p>
          <button type="button" className="mt-4 underline underline-offset-4" onClick={() => void copy()}>
            {copied ? "Copied" : "Copy email"}
          </button>
        </article>
      </div>
    </section>
  )
}
