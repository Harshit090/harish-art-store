import type { SlotId } from "../../data/slots.ts"
import type { Tone } from "../../data/types.ts"
import { useSiteImages } from "../site-images.tsx"

const tones: Record<Tone, string> = {
  tan: "bg-tan text-ink",
  sage: "bg-sage text-ink",
  band: "bg-band text-ink",
  green: "bg-emerald-700 text-bg",
}

export function Placeholder({
  label,
  alt,
  tone = "tan",
  className = "",
  slot,
  variant = "default",
}: {
  label: string
  alt?: string
  tone?: Tone
  className?: string
  slot?: SlotId
  variant?: "default" | "thumb"
}) {
  const images = useSiteImages()
  const url = slot ? images[slot] : undefined
  const frame = /\brounded-/.test(className) ? className : `rounded-media ${className}`
  if (url) return <img src={url} alt={alt ?? label} className={`h-full w-full object-cover ${frame}`} />
  if (variant === "thumb") {
    return (
      <div className={`grid place-items-center p-2 text-center ${tones[tone]} ${frame}`} aria-hidden="true">
        <span className="line-clamp-2 text-xs font-medium leading-snug">{label}</span>
      </div>
    )
  }
  return (
    <div className={`grid place-items-center gap-1 p-4 text-center ${tones[tone]} ${frame}`} aria-hidden="true">
      <span className="font-serif text-xl leading-tight">{label}</span>
      <span className="text-[0.65rem] uppercase tracking-[0.18em] opacity-70">Placeholder</span>
    </div>
  )
}
