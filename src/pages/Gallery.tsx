import { useMemo, useState } from "react"
import { artworks } from "../data/artworks.ts"
import type { GalleryItem } from "../data/types.ts"
import { Lightbox } from "../components/gallery/Lightbox.tsx"
import { ParallaxDrift } from "../components/gallery/ParallaxDrift.tsx"
import { RevealMask } from "../components/gallery/RevealMask.tsx"
import { PageHeader } from "../components/ui/PageHeader.tsx"
import { Seo } from "../components/ui/Seo.tsx"

export default function Gallery() {
  const categories = ["All", ...new Set(artworks.map((item) => item.category))]
  const [category, setCategory] = useState("All")
  const [index, setIndex] = useState<number | null>(null)
  const items = useMemo<GalleryItem[]>(
    () =>
      artworks
        .filter((item) => category === "All" || item.category === category)
        .map((item) => ({ id: item.id, title: item.title, alt: item.alt, tone: item.tone, slot: item.slot })),
    [category],
  )
  function open(id: string) {
    const next = items.findIndex((item) => item.id === id)
    if (next >= 0) setIndex(next)
  }

  return (
    <>
      <Seo title="Gallery" description="Placeholder studies for frames, gifts, and the Jaipur studio." path="/gallery" />
      <PageHeader eyebrow="The studio" title="Gallery" body="Tap a picture to open it. Photographs are set from Studio images." />
      <div className="mx-auto flex max-w-6xl flex-wrap gap-2 px-5 pb-10">
        {categories.map((item) => (
          <button key={item} type="button" aria-pressed={category === item} className={`min-h-11 rounded-lg px-4 py-2.5 ${category === item ? "bg-emerald-700 text-bg" : "bg-band"}`} onClick={() => setCategory(item)}>
            {item}
          </button>
        ))}
      </div>
      <div key={category} className="page-enter flex flex-col gap-16 pb-20">
        <ParallaxDrift items={items} onSelect={(id) => open(id)} />
        <RevealMask items={items} variant="loose" onSelect={(id) => open(id)} />
      </div>
      <Lightbox items={items} index={index} onClose={() => setIndex(null)} onIndex={setIndex} />
    </>
  )
}
