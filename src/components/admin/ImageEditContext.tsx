import { createContext, useContext, useMemo, type ReactNode } from "react"
import { Outlet } from "react-router-dom"
import { useRefreshSiteImages } from "../site-images.tsx"

type ImageEditValue = {
  enabled: boolean
  refreshMedia: () => void
}

const ImageEditContext = createContext<ImageEditValue | null>(null)

export function ImageEditProvider({ children }: { children: ReactNode }) {
  const refreshMedia = useRefreshSiteImages()
  const value = useMemo(() => ({ enabled: true, refreshMedia }), [refreshMedia])
  return <ImageEditContext.Provider value={value}>{children}</ImageEditContext.Provider>
}

export function ImageEditLayout() {
  return (
    <ImageEditProvider>
      <Outlet />
    </ImageEditProvider>
  )
}

export function useImageEdit(): ImageEditValue {
  const ctx = useContext(ImageEditContext)
  if (!ctx) return { enabled: false, refreshMedia: () => {} }
  return ctx
}