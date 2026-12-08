import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import { useLocation } from "react-router-dom"

const Images = createContext<Record<string, string>>({})

function asMap(data: unknown) {
  if (!data || typeof data !== "object") return {}
  const out: Record<string, string> = {}
  for (const [key, value] of Object.entries(data)) {
    if (typeof value === "string" && value.startsWith("/api/media-file/")) out[key] = value
  }
  return out
}

export function SiteImages({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const [images, setImages] = useState<Record<string, string>>({})

  useEffect(() => {
    let gone = false
    fetch("/api/media")
      .then((res) => (res.ok ? res.json() : {}))
      .then((data) => {
        if (!gone) setImages(asMap(data))
      })
      .catch(() => {})
    return () => {
      gone = true
    }
  }, [pathname])

  return <Images.Provider value={images}>{children}</Images.Provider>
}

export function useSiteImages() {
  return useContext(Images)
}
