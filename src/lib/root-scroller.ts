/** Scroll container shared by Lenis and ScrollTrigger (client only). */
export const rootScroller =
  typeof document !== "undefined" ? document.documentElement : (null as unknown as HTMLElement)