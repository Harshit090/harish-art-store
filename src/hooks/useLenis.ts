import { useLayoutEffect } from "react"
import { useLocation } from "react-router-dom"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import Lenis from "lenis"

gsap.registerPlugin(ScrollTrigger)

let current: Lenis | null = null

function section(target: string) {
  if (!/^#[A-Za-z][\w-]*$/.test(target)) return null
  return document.querySelector(target)
}

export function scrollPage(target: number | string) {
  if (typeof target === "string" && !section(target)) return
  if (current) {
    current.scrollTo(target, { immediate: true, offset: typeof target === "string" ? -64 : 0 })
    return
  }
  if (typeof target === "number") window.scrollTo(0, target)
  else section(target)?.scrollIntoView()
}

export function useLenis() {
  const { pathname } = useLocation()

  useLayoutEffect(() => {
    const lenis = new Lenis({ lerp: 0.12, autoRaf: false })
    current = lenis
    lenis.on("scroll", () => ScrollTrigger.update())
    const tick = (time: number) => {
      lenis.raf(time * 1000)
    }
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    ScrollTrigger.refresh()
    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
      if (current === lenis) current = null
    }
  }, [])

  useLayoutEffect(() => {
    ScrollTrigger.refresh()
  }, [pathname])
}
