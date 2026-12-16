import { useEffect, useState } from "react"

/** Matches Tailwind `md` — mobile-first layouts below 768px */
export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia(query).matches : false,
  )

  useEffect(() => {
    const media = window.matchMedia(query)
    const onChange = () => setMatches(media.matches)
    onChange()
    media.addEventListener("change", onChange)
    return () => media.removeEventListener("change", onChange)
  }, [query])

  return matches
}

export function useNarrowViewport() {
  return useMediaQuery("(max-width: 767px), ((orientation: landscape) and (max-height: 500px))")
}