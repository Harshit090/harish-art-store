import type { GalleryItem } from "../../data/types.ts"
import { Placeholder } from "../ui/Placeholder.tsx"

export function RevealMask({
  items,
  onSelect,
}: {
  items: GalleryItem[]
  speed?: number
  variant?: "default" | "loose"
  onSelect?: (id: string) => void
}) {
  return (
    <div className="mx-auto grid w-full max-w-6xl gap-10 px-5">
      {items.map((item) => (
        <article key={item.id}>
          <h2 className="relative z-10 mb-3 font-serif text-3xl">{item.title}</h2>
          <button type="button" className="block w-full overflow-hidden rounded-media text-left" onClick={() => onSelect?.(item.id)}>
            <Placeholder slot={item.slot} label={item.title} alt={item.alt} tone={item.tone} className="aspect-[16/9]" />
          </button>
        </article>
      ))}
    </div>
  )
}
