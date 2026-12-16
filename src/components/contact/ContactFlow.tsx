import { useEffect, useRef, useState } from "react"
import { useLocation } from "react-router-dom"
import { useSiteCatalog } from "../site-catalog.tsx"
import {
  budgets,
  enquiryOccasions,
  interestsFor,
  isEnquiryOccasion,
  occasionLabel,
  timelines,
  type EnquiryOccasionId,
} from "../../lib/enquiry.ts"
import { isIndianMobile, normalizeIndianMobile } from "../../lib/validation.js"
import { enquiryText, whatsappHref } from "../../lib/whatsapp.ts"

type Preset = {
  occasion?: string
  interests?: string[]
  productId?: string
  variant?: string
}

type Draft = {
  step: 1 | 2 | 3
  occasion: string
  interests: string[]
  budget: string
  timeline: string
  phone: string
}

const STORAGE = "harish-enquiry"

function readDraft(): Partial<Draft> {
  try {
    const raw = sessionStorage.getItem(STORAGE)
    return raw ? (JSON.parse(raw) as Partial<Draft>) : {}
  } catch {
    return {}
  }
}

export function ContactFlow({ preset, onDone, tone = "plain" }: { preset?: Preset; onDone?: () => void; tone?: "plain" | "inverse" }) {
  const { products } = useSiteCatalog()
  const location = useLocation()
  const stored = preset ? {} : readDraft()
  const starting = preset?.occasion && isEnquiryOccasion(preset.occasion) ? preset.occasion : stored.occasion && isEnquiryOccasion(stored.occasion) ? stored.occasion : ""
  const [step, setStep] = useState<1 | 2 | 3>(stored.step === 2 || stored.step === 3 ? stored.step : 1)
  const [occasion, setOccasion] = useState(starting)
  const [interests, setInterests] = useState<string[]>(() => {
    const allowed = new Set(starting ? interestsFor(starting, products) : [])
    return (preset?.interests ?? stored.interests ?? []).filter((item) => allowed.has(item))
  })
  const [budget, setBudget] = useState(stored.budget ?? "")
  const [timeline, setTimeline] = useState(stored.timeline ?? "")
  const [phone, setPhone] = useState(stored.phone ?? "")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const widget = useRef<string | null>(null)
  const pending = useRef<((token: string) => void) | null>(null)
  const ink = tone === "inverse" ? "text-bg" : "text-ink"
  const button = tone === "inverse" ? "rounded-control bg-bg text-emerald-700" : "rounded-control bg-emerald-700 text-bg hover:bg-emerald-500"

  useEffect(() => {
    if (preset) return
    const draft: Draft = { step, occasion, interests, budget, timeline, phone }
    sessionStorage.setItem(STORAGE, JSON.stringify(draft))
  }, [preset, step, occasion, interests, budget, timeline, phone])

  useEffect(() => {
    const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY
    const host = box.current
    if (!siteKey || !host) return
    let cancelled = false
    const script = document.createElement("script")
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
    script.async = true
    script.onload = () => {
      if (cancelled || !window.turnstile) return
      widget.current = window.turnstile.render(host, {
        sitekey: siteKey,
        size: "invisible",
        callback: (token: string) => pending.current?.(token),
        "error-callback": () => pending.current?.(""),
      })
    }
    document.body.appendChild(script)
    return () => {
      cancelled = true
      script.remove()
    }
  }, [])

  function choose(id: EnquiryOccasionId) {
    setOccasion(id)
    setInterests((preset?.interests ?? []).filter((item) => interestsFor(id, products).includes(item)))
    setError("")
  }

  function toggle(interest: string) {
    setInterests((current) => {
      if (current.includes(interest)) return current.filter((item) => item !== interest)
      if (current.length >= 8) return current
      return [...current, interest]
    })
  }

  function spamToken() {
    const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY
    if (!siteKey) return Promise.resolve("")
    return new Promise<string>((resolve, reject) => {
      if (!window.turnstile || !widget.current) {
        reject(new Error("Spam check is still loading."))
        return
      }
      const timer = window.setTimeout(() => reject(new Error("Spam check timed out.")), 8000)
      pending.current = (token) => {
        window.clearTimeout(timer)
        if (!token) reject(new Error("Spam check failed."))
        else resolve(token)
      }
      window.turnstile.execute(widget.current)
    })
  }

  async function submit() {
    const normalised = normalizeIndianMobile(phone)
    if (!isIndianMobile(normalised) || !isEnquiryOccasion(occasion)) {
      setError("Enter a 10-digit Indian mobile number.")
      return
    }
    setBusy(true)
    setError("")
    const payload = {
      phone: normalised,
      occasion,
      interests,
      budget,
      timeline,
      sourcePage: location.pathname,
      productId: preset?.productId ?? "",
      variant: preset?.variant ?? "",
    }
    try {
      const token = await spamToken()
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...payload, token }),
      })
      const data = (await res.json().catch(() => ({}))) as { error?: string }
      if (!res.ok) {
        setError(data.error || "We couldn't save this. You can still continue on WhatsApp.")
        setBusy(false)
        return
      }
      onDone?.()
      window.location.assign(whatsappHref(enquiryText({ ...payload, occasion: occasionLabel(occasion) })))
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong.")
      setBusy(false)
    }
  }

  const chips = occasion ? interestsFor(occasion, products) : []
  const fallback = isIndianMobile(phone)
    ? whatsappHref(enquiryText({ phone: normalizeIndianMobile(phone), occasion: occasionLabel(occasion), interests, budget, timeline, variant: preset?.variant ?? "" }))
    : ""

  return (
    <div className={ink}>
      <p className="text-sm uppercase tracking-[0.18em] text-copper">
        Step {step} of 3
      </p>
      <div className="mt-3 h-px bg-current/20">
        <span className="ease-bar block h-px origin-left bg-copper" style={{ width: `${(step / 3) * 100}%` }} />
      </div>
      <div key={step} className="animate-step mt-8">
        {step === 1 ? (
          <div>
            <h3 className="font-serif text-3xl">What are you looking for?</h3>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {enquiryOccasions.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={occasion === item.id}
                  onClick={() => choose(item.id)}
                  className={`min-h-24 rounded-card bg-bg px-4 py-5 text-left font-serif text-2xl text-ink ${occasion === item.id ? "ring-2 ring-copper" : ""}`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <button type="button" className={`mt-6 px-6 py-3 ${button}`} disabled={!occasion} onClick={() => setStep(2)}>
              Continue
            </button>
          </div>
        ) : null}
        {step === 2 ? (
          <div>
            <h3 className="font-serif text-3xl">Pick what interests you.</h3>
            <div className="mt-6 flex flex-wrap gap-2">
              {chips.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  aria-pressed={interests.includes(chip)}
                  onClick={() => toggle(chip)}
                  className={`min-h-11 rounded-control bg-bg px-4 py-2.5 text-ink ${interests.includes(chip) ? "ring-2 ring-copper" : ""}`}
                >
                  {chip}
                </button>
              ))}
            </div>
            <p className="mt-8 text-sm uppercase tracking-[0.16em]">Budget</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {budgets.map((item) => (
                <button key={item} type="button" aria-pressed={budget === item} onClick={() => setBudget(item)} className={`min-h-11 rounded-control bg-bg px-4 py-2.5 text-ink ${budget === item ? "ring-2 ring-copper" : ""}`}>
                  {item}
                </button>
              ))}
            </div>
            <p className="mt-8 text-sm uppercase tracking-[0.16em]">Needed by</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {timelines.map((item) => (
                <button key={item} type="button" aria-pressed={timeline === item} onClick={() => setTimeline(item)} className={`min-h-11 rounded-control bg-bg px-4 py-2.5 text-ink ${timeline === item ? "ring-2 ring-copper" : ""}`}>
                  {item}
                </button>
              ))}
            </div>
            <div className="mt-6 flex gap-3">
              <button type="button" className="max-md:inline-flex max-md:min-h-11 max-md:min-w-11 max-md:items-center" onClick={() => setStep(1)}>
                Back
              </button>
              <button type="button" className={`px-6 py-3 ${button}`} onClick={() => setStep(3)}>
                Continue
              </button>
            </div>
          </div>
        ) : null}
        {step === 3 ? (
          <form
            onSubmit={(event) => {
              event.preventDefault()
              void submit()
            }}
          >
            <h3 className="font-serif text-3xl">Your number.</h3>
            <label htmlFor="phone" className="mt-6 block text-sm">
              WhatsApp mobile
            </label>
            <div className="mt-2 flex max-w-sm overflow-hidden rounded-control bg-bg text-ink">
              <span className="grid place-items-center px-3">+91</span>
              <input
                id="phone"
                name="phone"
                inputMode="numeric"
                autoComplete="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                className="min-h-11 w-full bg-transparent px-3 py-3"
                required
              />
            </div>
            <p className="mt-4 max-w-md text-sm">We'll message you on WhatsApp about this enquiry.</p>
            <div ref={box} />
            {error ? (
              <p role="alert" className="mt-4">
                {error}{" "}
                {fallback ? (
                  <a className="underline" href={fallback}>
                    Open WhatsApp anyway
                  </a>
                ) : null}
              </p>
            ) : null}
            <div className="mt-6 flex gap-3">
              <button type="button" className="max-md:inline-flex max-md:min-h-11 max-md:min-w-11 max-md:items-center" onClick={() => setStep(2)}>
                Back
              </button>
              <button type="submit" className={`px-6 py-3 ${button}`} disabled={busy}>
                {busy ? "Saving…" : "Continue on WhatsApp"}
              </button>
            </div>
          </form>
        ) : null}
      </div>
    </div>
  )
}
