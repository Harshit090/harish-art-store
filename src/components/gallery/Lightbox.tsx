import { useEffect, useRef, useState } from "react"
import { Link } from "react-router-dom"
import type { GalleryItem } from "../../data/types.ts"
import { Placeholder } from "../ui/Placeholder.tsx"

export function Lightbox({
  items,
  index,
  onClose,
  onIndex,
}: {
  items: GalleryItem[]
  index: number | null
  onClose: () => void
  onIndex: (index: number) => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const [zoom, setZoom] = useState(false)
  const item = index == null ? null : items[index]

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (item && !dialog.open) dialog.showModal()
    if (!item && dialog.open) dialog.close()
  }, [item])

  useEffect(() => {
    setZoom(false)
  }, [item?.id])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (index == null) return
      if (event.key === "ArrowRight") onIndex((index + 1) % items.length)
      if (event.key === "ArrowLeft") onIndex((index - 1 + items.length) % items.length)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [index, items.length, onIndex])

  return (
    <dialog
      ref={ref}
      className="m-0 max-h-[100dvh] w-full max-w-[100vw] border-0 bg-transparent p-0 text-bg backdrop:bg-ink/70"
      onClose={onClose}
      aria-label={item?.title ?? "Artwork"}
    >
      {item ? (
        <div className="grid max-h-[100dvh] gap-4 overflow-auto bg-emerald-900 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))] md:p-8">
          <div className={`overflow-auto ${zoom ? "max-h-[min(70svh,70dvh)]" : ""}`}>
            <Placeholder key={item.id} slot={item.slot} label={item.title} alt={item.alt} tone={item.tone} className={`fade-enter ease-move aspect-[16/9] rounded-none ${zoom ? "scale-125" : ""}`} />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-3xl">{item.title}</h2>
            <div className="flex flex-wrap gap-2 text-sm md:gap-3">
              <button type="button" className="min-h-11 rounded-lg px-4 py-2.5 underline-offset-4 hover:underline" onClick={() => setZoom((value) => !value)}>
                {zoom ? "Fit" : "Zoom"}
              </button>
              <button type="button" className="min-h-11 rounded-lg px-4 py-2.5 underline-offset-4 hover:underline" onClick={() => onIndex((index! - 1 + items.length) % items.length)}>
                Previous
              </button>
              <button type="button" className="min-h-11 rounded-lg px-4 py-2.5 underline-offset-4 hover:underline" onClick={() => onIndex((index! + 1) % items.length)}>
                Next
              </button>
              <Link className="inline-flex min-h-11 items-center rounded-lg px-4 py-2.5 underline-offset-4 hover:underline" to={`/contact?interest=${encodeURIComponent(item.title)}`}>
                Enquire
              </Link>
              <Link className="inline-flex min-h-11 items-center rounded-lg px-4 py-2.5 underline-offset-4 hover:underline" to="/shop">
                Buy
              </Link>
              <button type="button" className="min-h-11 rounded-lg bg-bg/15 px-4 py-2.5 font-medium" onClick={onClose}>
                Close
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </dialog>
  )
}
