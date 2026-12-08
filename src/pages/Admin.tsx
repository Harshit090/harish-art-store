import { useEffect, useRef, useState, type FormEvent } from "react"
import { Helmet } from "react-helmet-async"
import { imageSlots, type SlotId } from "../data/slots.ts"
import { imageError } from "../lib/media.js"

const allowed = imageSlots.map((slot) => slot.id)

async function read(res: Response) {
  try {
    return (await res.json()) as { ok?: boolean; error?: string }
  } catch {
    return {}
  }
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
  const [authed, setAuthed] = useState<boolean | null>(null)
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [images, setImages] = useState<Record<string, string>>({})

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
    fetch("/api/admin/session")
      .then(read)
      .then((data) => setAuthed(data.ok === true))
      .catch(() => setAuthed(false))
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
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" })
    setAuthed(false)
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-16">
      <Helmet>
        <title>Studio images</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <p className="text-xs uppercase tracking-[0.22em] text-copper">Studio</p>
      <h1 className="mt-3 font-serif text-5xl">Images</h1>
      <p className="mt-4 max-w-xl text-muted">
        Replace the coloured blocks on the home page and in the gallery. An empty section keeps its placeholder. Product photos stay as they are.
      </p>
      {authed === null ? <p className="mt-10">Checking…</p> : null}
      {authed === false ? (
        <form className="mt-10 grid max-w-sm gap-3" onSubmit={(event) => void login(event)}>
          <label className="grid gap-2">
            Password
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="border border-ink/20 bg-bg px-3 py-2"
            />
          </label>
          <button type="submit" className="bg-emerald-700 px-4 py-2 text-bg">
            Sign in
          </button>
          {error ? <p className="text-sm">{error}</p> : null}
        </form>
      ) : null}
      {authed ? (
        <>
          <button type="button" className="mt-6 underline underline-offset-4" onClick={() => void logout()}>
            Sign out
          </button>
          {groups().map(([group, slots]) => (
            <section key={group} className="mt-12">
              <h2 className="font-serif text-3xl">{group}</h2>
              {slots.map((slot) => (
                <SlotRow key={slot.id} slot={slot} url={images[slot.id]} onDone={loadImages} />
              ))}
            </section>
          ))}
        </>
      ) : null}
    </div>
  )
}
