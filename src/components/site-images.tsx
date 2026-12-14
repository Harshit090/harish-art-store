import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react"
import { useLocation } from "react-router-dom"
import { isStudioRoute } from "../lib/route-transition.ts"

function asMap(data: unknown) {
  if (!data || typeof data !== "object") return {}
  const out: Record<string, string> = {}
  for (const [key, value] of Object.entries(data)) {
    if (typeof value === "string" && value.startsWith("/api/media-file/")) out[key] = value
  }
  return out
}

const Images = createContext<Record<string, string>>({})
const RefreshImages = createContext<() => void>(() => {})

export function SiteImages({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const [images, setImages] = useState<Record<string, string>>({})

  const refresh = useCallback(() => {
    fetch("/api/media")
      .then((res) => (res.ok ? res.json() : {}))
      .then((data) => setImages(asMap(data)))
      .catch(() => {})
  }, [])

  const prevPath = useRef(pathname)
  useEffect(() => {
    const prev = prevPath.current
    prevPath.current = pathname
    if (isStudioRoute(pathname) && isStudioRoute(prev)) return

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

  return (
    <RefreshImages.Provider value={refresh}>
      <Images.Provider value={images}>{children}</Images.Provider>
    </RefreshImages.Provider>
  )
}

export function useSiteImages() {
  return useContext(Images)
}

export function useRefreshSiteImages() {
  return useContext(RefreshImages)
}