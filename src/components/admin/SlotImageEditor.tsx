import { useId, useRef, useState } from "react"
import { imageSlots, type SlotId } from "../../data/slots.ts"
import { readAdminJson } from "../../lib/admin-client.ts"
import { imageError } from "../../lib/media.js"

const allowed = imageSlots.map((slot) => slot.id)

function slotLabel(id: SlotId) {
  return imageSlots.find((slot) => slot.id === id)?.label ?? id
}

export function SlotImageEditor({
  slotId,
  hasImage,
  onDone,
}: {
  slotId: SlotId
  hasImage: boolean
  onDone: () => void
}) {
  const label = slotLabel(slotId)
  const dialogId = useId()
  const input = useRef<HTMLInputElement>(null)
  const [open, setOpen] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [status, setStatus] = useState("")

  function close() {
    setOpen(false)
    setFile(null)
    setStatus("")
    if (input.current) input.current.value = ""
  }

  async function save() {
    if (!file) return
    const problem = imageError(slotId, file.type, file.size, allowed)
    if (problem) {
      setStatus(problem)
      return
    }
    setStatus("Saving…")
    const res = await fetch(`/api/admin/image?slot=${slotId}`, {
      method: "POST",
      headers: { "content-type": file.type },
      body: file,
    })
    const data = await readAdminJson(res)
    if (!res.ok) {
      setStatus(data.error ?? "Could not save the image.")
      return
    }
    close()
    onDone()
  }

  async function clear() {
    setStatus("Removing…")
    const res = await fetch(`/api/admin/image?slot=${slotId}`, { method: "DELETE" })
    const data = await readAdminJson(res)
    if (!res.ok) {
      setStatus(data.error ?? "Could not remove the image.")
      return
    }
    close()
    onDone()
  }

  return (
  <>
      <div className="pointer-events-none absolute inset-0 rounded-[inherit] ring-2 ring-inset ring-transparent transition group-hover:pointer-events-auto group-hover:ring-emerald-500/50 group-focus-within:pointer-events-auto group-focus-within:ring-emerald-500/50" />
      <div className="pointer-events-auto absolute left-2 top-2 z-30 flex flex-wrap items-center gap-2 opacity-0 transition group-hover:opacity-100 group-focus-within:opacity-100">
        <span className="rounded-control bg-ink/80 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-bg">
          {label}
        </span>
        <button
          type="button"
          className="rounded-control bg-bg px-2 py-1 text-xs font-medium text-ink shadow-sm"
          onClick={(event) => {
            event.stopPropagation()
            setOpen(true)
          }}
        >
          Edit
        </button>
      </div>
      {open ? (
        <>
          <button type="button" className="fixed inset-0 z-[55] bg-ink/40" aria-label="Close editor" onClick={close} />
          <dialog
            open
            aria-labelledby={dialogId}
            className="fixed left-1/2 top-1/2 z-[60] w-[min(24rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 rounded-card border border-ink/10 bg-bg p-5 shadow-[0_16px_48px_rgb(var(--ink-rgb)/0.18)]"
          >
          <p id={dialogId} className="font-serif text-lg text-ink">
            {label}
          </p>
          <p className="mt-1 text-xs text-muted">JPEG, PNG, WebP, or AVIF. This spot on the live page will update after you save.</p>
          <input
            ref={input}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            className="mt-4 w-full text-sm"
            onChange={(event) => {
              setFile(event.target.files?.[0] ?? null)
              setStatus("")
            }}
          />
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              className="rounded-control bg-emerald-700 px-3 py-2 text-sm text-bg disabled:opacity-40"
              disabled={!file}
              onClick={() => void save()}
            >
              Save
            </button>
            <button
              type="button"
              className="rounded-control border border-ink/15 px-3 py-2 text-sm disabled:opacity-40"
              disabled={!hasImage}
              onClick={() => void clear()}
            >
              Remove
            </button>
            <button type="button" className="px-3 py-2 text-sm text-muted" onClick={close}>
              Cancel
            </button>
          </div>
          {status ? <p className="mt-2 text-sm text-muted">{status}</p> : null}
          </dialog>
        </>
      ) : null}
  </>
  )
}