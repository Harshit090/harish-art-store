import { useEffect, useRef, useState, type FormEvent } from "react"
import { useSearchParams } from "react-router-dom"
import { Helmet } from "react-helmet-async"
import { imageSlots, type SlotId } from "../data/slots.ts"
import { imageError } from "../lib/media.js"
import { AdminProducts } from "./admin-products.tsx"

const allowed = imageSlots.map((slot) => slot.id)

async function read(res: Response) {
  try {
    return (await res.json()) as {
      ok?: boolean
      error?: string
      mailed?: boolean
      catalogStorage?: boolean
      imageStorage?: boolean
    }
  } catch {
    return {}
  }
}

function PasswordField({
  label,
  value,
  onChange,
  show,
  onToggle,
  autoComplete,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  show: boolean
  onToggle: () => void
  autoComplete: string
}) {
  return (
    <div className="grid gap-2">
      <span className="flex items-center justify-between">
        <label htmlFor="studio-password">{label}</label>
        <button type="button" className="text-sm underline underline-offset-4" onClick={onToggle}>
          {show ? "Hide password" : "Show password"}
        </button>
      </span>
      <input
        id="studio-password"
        type={show ? "text" : "password"}
        autoComplete={autoComplete}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="border border-ink/20 bg-bg px-3 py-2"
      />
    </div>
  )
}

function groups() {
  const map = new Map<string, { id: SlotId; label: string }[]>()
  for (const slot of imageSlots) {
    const list = map.get(slot.group) ?? []
    list.push(slot)
    map.set(slot.group, list)
  }
  return [...map]
}

function SlotRow({
  slot,
  url,
  onDone,
}: {
  slot: { id: SlotId; label: string }
  url?: string
  onDone: () => void
}) {
  const input = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [status, setStatus] = useState("")

  async function save() {
    if (!file) return
    const problem = imageError(slot.id, file.type, file.size, allowed)
    if (problem) {
      setStatus(problem)
      return
    }
    setStatus("Saving…")
    const res = await fetch(`/api/admin/image?slot=${slot.id}`, {
      method: "POST",
      headers: { "content-type": file.type },
      body: file,
    })
    const data = await read(res)
    if (!res.ok) {
      setStatus(data.error ?? "Could not save the image.")
      return
    }
    if (input.current) input.current.value = ""
    setFile(null)
    setStatus("Saved")
    onDone()
  }

  async function clear() {
    setStatus("Removing…")
    const res = await fetch(`/api/admin/image?slot=${slot.id}`, { method: "DELETE" })
    const data = await read(res)
    if (!res.ok) {
      setStatus(data.error ?? "Could not remove the image.")
      return
    }
    setStatus("Removed")
    onDone()
  }

  return (
    <div className="grid gap-3 border-t border-ink/10 py-5 sm:grid-cols-[9rem_1fr] sm:items-center">
      <div>
        {url ? <img src={url} alt="" className="h-24 w-36 object-cover" /> : <p className="text-sm text-muted">Placeholder</p>}
      </div>
      <div>
        <p className="font-serif text-2xl">{slot.label}</p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <input
            ref={input}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            onChange={(event) => {
              setFile(event.target.files?.[0] ?? null)
              setStatus("")
            }}
          />
          <button type="button" className="bg-emerald-700 px-4 py-2 text-bg disabled:opacity-40" disabled={!file} onClick={() => void save()}>
            Save
          </button>
          <button type="button" className="underline underline-offset-4 disabled:opacity-40" disabled={!url} onClick={() => void clear()}>
            Remove
          </button>
        </div>
        {status ? <p className="mt-2 text-sm text-muted">{status}</p> : null}
      </div>
    </div>
  )
}

export default function Admin() {
  const [params, setParams] = useSearchParams()
  const resetToken = params.get("reset") ?? ""
  const [authed, setAuthed] = useState<boolean | null>(null)
  const [password, setPassword] = useState("")
  const [nextPassword, setNextPassword] = useState("")
  const [show, setShow] = useState(false)
  const [error, setError] = useState("")
  const [note, setNote] = useState("")
  const [images, setImages] = useState<Record<string, string>>({})
  const [tab, setTab] = useState<"photos" | "products">("photos")
  const [imageStorage, setImageStorage] = useState<boolean | null>(null)

  function loadSession() {
    fetch("/api/admin/session")
      .then(read)
      .then((data) => {
        setAuthed(data.ok === true)
        if (typeof data.imageStorage === "boolean") setImageStorage(data.imageStorage)
      })
      .catch(() => setAuthed(false))
  }

  function loadImages() {
    fetch("/api/media")
      .then((res) => (res.ok ? res.json() : {}))
      .then((data: unknown) => {
        if (!data || typeof data !== "object") return
        const next: Record<string, string> = {}
        for (const [key, value] of Object.entries(data)) {
          if (typeof value === "string" && value.startsWith("/api/media-file/")) next[key] = value
        }
        setImages(next)
      })
      .catch(() => {})
  }

  useEffect(() => {
    loadSession()
    loadImages()
  }, [])

  async function login(event: FormEvent) {
    event.preventDefault()
    setError("")
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ password }),
    })
    const data = await read(res)
    if (!res.ok) {
      setError(data.error ?? "Could not sign in.")
      return
    }
    setPassword("")
    setAuthed(true)
    loadSession()
  }

  async function sendLink() {
    setError("")
    setNote("")
    const res = await fetch("/api/admin/password-link", { method: "POST" })
    const data = await read(res)
    if (!res.ok) {
      setError(data.error ?? "Could not send the email.")
      return
    }
    setNote(
      data.mailed === false
        ? "Email isn't set up on this machine. The link was printed in the terminal that is running the site."
        : "Sent. Only the owner's email receives the link. It expires in one hour.",
    )
  }

  async function changePassword(event: FormEvent) {
    event.preventDefault()
    setError("")
    const res = await fetch("/api/admin/password", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: resetToken, password: nextPassword }),
    })
    const data = await read(res)
    if (!res.ok) {
      setError(data.error ?? "Could not change the password.")
      return
    }
    setNextPassword("")
    setParams({}, { replace: true })
    setAuthed(true)
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" })
    setAuthed(false)
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-16">
      <Helmet>
        <title>Studio</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <p className="text-xs uppercase tracking-[0.22em] text-copper">Studio</p>
      <h1 className="mt-3 font-serif text-5xl">Manage</h1>
      <p className="mt-4 max-w-xl text-muted">Update section photos and the shop catalogue. Sign in once; your session lasts until you sign out.</p>
      {authed === null ? <p className="mt-10">Checking…</p> : null}
      {authed === false && resetToken ? (
        <form className="mt-10 grid max-w-sm gap-3" onSubmit={(event) => void changePassword(event)}>
          <PasswordField
            label="New password"
            value={nextPassword}
            onChange={setNextPassword}
            show={show}
            onToggle={() => setShow((value) => !value)}
            autoComplete="new-password"
          />
          <button type="submit" className="bg-emerald-700 px-4 py-2 text-bg">
            Save password
          </button>
          {error ? <p className="text-sm">{error}</p> : null}
        </form>
      ) : null}
      {authed === false && !resetToken ? (
        <form className="mt-10 grid max-w-sm gap-3" onSubmit={(event) => void login(event)}>
          <PasswordField
            label="Password"
            value={password}
            onChange={setPassword}
            show={show}
            onToggle={() => setShow((value) => !value)}
            autoComplete="current-password"
          />
          <button type="submit" className="bg-emerald-700 px-4 py-2 text-bg">
            Sign in
          </button>
          <button type="button" className="justify-self-start underline underline-offset-4" onClick={() => void sendLink()}>
            Email a link to change the password
          </button>
          {note ? <p className="text-sm text-muted">{note}</p> : null}
          {error ? <p className="text-sm">{error}</p> : null}
        </form>
      ) : null}
      {authed ? (
        <>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <div className="flex gap-2">
              <button
                type="button"
                className={`px-4 py-2 text-sm ${tab === "photos" ? "bg-emerald-700 text-bg" : "bg-band"}`}
                onClick={() => setTab("photos")}
              >
                Photos
              </button>
              <button
                type="button"
                className={`px-4 py-2 text-sm ${tab === "products" ? "bg-emerald-700 text-bg" : "bg-band"}`}
                onClick={() => setTab("products")}
              >
                Products
              </button>
            </div>
            <button type="button" className="text-sm underline underline-offset-4" onClick={() => void logout()}>
              Sign out
            </button>
          </div>
          {imageStorage === false ? (
            <p className="mt-6 max-w-xl border border-ink/15 bg-band/40 px-4 py-3 text-sm text-muted">
              Lite mode: photo uploads need R2 in Cloudflare (you can skip that for now). You can still sign in, import the product list, edit names and prices, and publish the shop.
            </p>
          ) : null}
          {tab === "photos" ? (
            <>
              <p className="mt-6 max-w-xl text-muted">Replace the coloured blocks on the home page and in the gallery. An empty slot keeps its placeholder.</p>
              {groups().map(([group, slots]) => (
                <section key={group} className="mt-12">
                  <h2 className="font-serif text-3xl">{group}</h2>
                  {slots.map((slot) => (
                    <SlotRow key={slot.id} slot={slot} url={images[slot.id]} onDone={loadImages} />
                  ))}
                </section>
              ))}
            </>
          ) : (
            <AdminProducts />
          )}
        </>
      ) : null}
    </div>
  )
}
