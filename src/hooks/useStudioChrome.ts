import { useLocation } from "react-router-dom"

export function useStudioPreviewPath() {
  const { pathname } = useLocation()
  return pathname.startsWith("/admin/studio")
}

/** Public or studio preview base path for the home anchor nav. */
export function useHomeScrollBase() {
  const { pathname } = useLocation()
  if (pathname.startsWith("/admin/studio/home")) {
    return "/admin/studio/home"
  }
  return "/"
}