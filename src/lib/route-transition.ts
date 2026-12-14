import { isPrimaryBrowseRoute } from "./browse-motion.ts"

export { isPrimaryBrowseRoute }

/** Keeps the layout shell mounted while switching studio sub-routes or primary browse. */
export function layoutOutletKey(pathname: string) {
  if (pathname.startsWith("/admin/studio")) return "admin-studio"
  if (isPrimaryBrowseRoute(pathname)) return "primary-browse"
  return pathname
}

export function isStudioRoute(pathname: string) {
  return pathname.startsWith("/admin/studio")
}

/** Standard page-enter when changing zones; skip inside browse trio and studio sub-routes. */
export function shouldPageEnter(to: string, from: string) {
  if (to === from) return false
  if (isPrimaryBrowseRoute(to) && isPrimaryBrowseRoute(from)) return false
  if (isStudioRoute(to) && isStudioRoute(from)) return false
  return true
}