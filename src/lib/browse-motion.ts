export const browseEase = "cubic-bezier(0.5, 0, 0, 1)"
export const browseSlideMs = 1000

export const primaryBrowsePanels = [
  { id: "home", path: "/", label: "Home" },
  { id: "gallery", path: "/gallery", label: "Gallery" },
  { id: "shop", path: "/shop", label: "Shop" },
] as const

export function isPrimaryBrowseRoute(pathname: string) {
  return pathname === "/" || pathname === "/gallery" || pathname === "/shop"
}

export function primaryBrowseIndex(pathname: string) {
  if (pathname === "/gallery") return 1
  if (pathname === "/shop") return 2
  return 0
}