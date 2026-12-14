import { useRef, useState } from "react"
import type { CatalogProduct } from "../../data/types.ts"
import { imageError } from "../../lib/media.js"

async function read(res: Response) {
  try {
    return (await res.json()) as { ok?: boolean; error?: string }
  } catch {
    return {}
  }
}

export function ProductRowImageCell({
  product,
  onImageChange,
  compact,
}: {
  product: CatalogProduct
  onImageChange: () => void
  compact?: boolean
}) {
  const input = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [status, setStatus] = useState("")

  async function upload() {
    if (!file || !product.id) return
    const problem = imageError(product.id, file.type, file.size, [product.id])
    if (problem) {
      setStatus(problem)
      return
    }
    setStatus("Saving…")
    const res = await fetch(`/api/admin/product-image?id=${encodeURIComponent(product.id)}`, {
      method: "POST",
      headers: { "content-type": file.type },
      body: file,
    })
    const data = await read(res)
    if (!res.ok) {
      setStatus(data.error ?? "Could not save the photo.")
      return
    }
    setStatus("Saved")
    setFile(null)
    if (input.current) input.current.value = ""
    onImageChange()
  }

  async function clearPhoto() {
    if (!product.id) return
    setStatus("Removing…")
    const res = await fetch(`/api/admin/product-image?id=${encodeURIComponent(product.id)}`, { method: "DELETE" })
    const data = await read(res)
    if (!res.ok) {
      setStatus(data.error ?? "Could not remove the photo.")
      return
    }
    setStatus("Removed")
    onImageChange()
  }

  if (compact) {
    return product.imageUrl ? (
      <img src={product.imageUrl} alt="" className="h-12 w-12 object-cover" />
    ) : (
      <span className="flex h-12 w-12 items-center justify-center bg-band text-xs text-muted">—</span>
    )
  }

  return (
    <div className="flex flex-wrap items-start gap-3">
      <div className="shrink-0">
        {product.imageUrl ? (
          <img src={product.imageUrl} alt="" className="h-28 w-36 object-cover" />
        ) : (
          <p className="text-sm text-muted">No photo yet</p>
        )}
      </div>
      <div className="flex min-w-[12rem] flex-col gap-2 text-sm">
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        <ImageUploadButtons disabled={!product.id} file={file} hasImage={Boolean(product.imageUrl)} onUpload={() => void upload()} onClear={() => void clearPhoto()} />
        {status ? <span className="text-muted">{status}</span> : null}
      </div>
    </div>
  )
}

function ImageUploadButtons({
  disabled,
  file,
  hasImage,
  onUpload,
  onClear,
}: {
  disabled: boolean
  file: File | null
  hasImage: boolean
  onUpload: () => void
  onClear: () => void
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" className="bg-emerald-700 px-3 py-1.5 text-bg disabled:opacity-40" disabled={disabled || !file} onClick={onUpload}>
        Save photo
      </button>
      <button type="button" className="underline underline-offset-4 disabled:opacity-40" disabled={disabled || !hasImage} onClick={onClear}>
        Remove photo
      </button>
    </div>
  )
}