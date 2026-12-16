import type { ReactNode } from "react"
import type { SlotId } from "../../data/slots.ts"
import type { Tone } from "../../data/types.ts"
import { splitMediaFrameClass } from "../../lib/media-frame.ts"
import { SlotImageEditor } from "../admin/SlotImageEditor.tsx"
import { useImageEdit } from "../admin/ImageEditContext.tsx"
import { scheduleScrollTriggerRefresh, useSiteImages } from "../site-images.tsx"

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
  const { enabled, refreshMedia } = useImageEdit()
  const url = slot ? images[slot] : undefined
  const frame = /\brounded-/.test(className) ? className : `rounded-media ${className}`
  const editable = Boolean(slot && enabled)
  const { shell: shellFrame, scale: scaleClass } = splitMediaFrameClass(frame)

  const innerFrame = editable ? "rounded-none" : frame
  let inner: ReactNode
  if (url) {
    const eager = slot === "hero"
    inner = (
      <img
        src={url}
        alt={alt ?? label}
        width={1200}
        height={1500}
        sizes={eager ? "100vw" : "(max-width: 767px) 100vw, 50vw"}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        className={`h-full w-full object-cover ${innerFrame}`}
        onLoad={scheduleScrollTriggerRefresh}
        onError={scheduleScrollTriggerRefresh}
      />
    )
  } else if (variant === "thumb") {
    inner = (
      <div className={`grid h-full w-full place-items-center p-2 text-center ${tones[tone]} ${innerFrame}`} aria-hidden={!alt}>
        <span className="line-clamp-2 text-xs font-medium leading-snug">{label}</span>
      </div>
    )
  } else {
    inner = (
      <div className={`grid h-full w-full place-items-center gap-1 p-4 text-center ${tones[tone]} ${innerFrame}`} aria-hidden={!alt}>
        <span className="font-serif text-xl leading-tight">{label}</span>
        <span className="text-[0.65rem] uppercase tracking-[0.18em] opacity-70">Placeholder</span>
      </div>
    )
  }

  if (!editable || !slot) return inner

  const media = scaleClass ? (
    <div className={`h-full w-full overflow-hidden rounded-[inherit] ${scaleClass} origin-center`}>{inner}</div>
  ) : (
    <div className="h-full w-full overflow-hidden rounded-[inherit]">{inner}</div>
  )

  return (
    <div className={`group relative isolate h-full w-full ${shellFrame}`}>
      {media}
      <SlotImageEditor slotId={slot} hasImage={Boolean(url)} onDone={refreshMedia} />
    </div>
  )
}