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

let moving = false

export function pageScrollMoving() {
  return moving
}

function easeInOut(t: number) {
  return t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2
}

export function scrollPageTop(duration = 0.55) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  if (current) {
    moving = false
    current.scrollTo(0, reduce || duration <= 0 ? { immediate: true } : { duration, easing: easeInOut })
    return
  }
  window.scrollTo(0, 0)
}

export function scrollPage(target: number | string) {
  if (typeof target === "string" && !section(target)) return
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  if (current) {
    if (typeof target !== "string" || reduce) {
      moving = false
      current.scrollTo(target, { immediate: true })
      return
    }
    const node = section(target)
    const distance = node ? Math.abs(node.getBoundingClientRect().top) : 0
    const duration = Math.min(1.8, Math.max(0.9, distance / 2200))
    moving = true
    current.scrollTo(target, {
      offset: 0,
      duration,
      lock: true,
      easing: easeInOut,
      onComplete: () => {
        moving = false
      },
    })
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
