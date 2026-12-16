import { useReducedMotion } from "./useReducedMotion.ts"
import { useNarrowViewport } from "./useMediaQuery.ts"

/** Stacked / non-pinned scroll sections on mobile or when user prefers reduced motion */
export function useSimpleScrollLayout() {
  const reduced = useReducedMotion()
  const narrow = useNarrowViewport()
  return reduced || narrow
}