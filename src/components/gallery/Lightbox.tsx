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
    <dialog ref={ref} className="bg-transparent text-bg" onClose={onClose} aria-label={item?.title ?? "Artwork"}>
      {item ? (
        <div className="grid gap-4 bg-emerald-900 p-4 md:p-8">
          <div className={`overflow-auto ${zoom ? "max-h-[70svh]" : ""}`}>
            <Placeholder key={item.id} slot={item.slot} label={item.title} alt={item.alt} tone={item.tone} className={`fade-enter ease-move aspect-[16/9] rounded-none ${zoom ? "scale-125" : ""}`} />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-3xl">{item.title}</h2>
            <div className="flex flex-wrap gap-3 text-sm">
              <button type="button" onClick={() => setZoom((value) => !value)}>
                {zoom ? "Fit" : "Zoom"}
              </button>
              <button type="button" onClick={() => onIndex((index! - 1 + items.length) % items.length)}>
                Previous
              </button>
              <button type="button" onClick={() => onIndex((index! + 1) % items.length)}>
                Next
              </button>
              <Link to={`/contact?interest=${encodeURIComponent(item.title)}`}>Enquire</Link>
              <Link to="/shop">Buy</Link>
              <button type="button" onClick={onClose}>
                Close
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </dialog>
  )
}
