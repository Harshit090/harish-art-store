import { useEffect, useRef } from "react"
import type { MouseEvent, ReactNode } from "react"
import { useReducedMotion } from "../../hooks/useReducedMotion.ts"

export function Tilt({ children, className = "" }: { children: ReactNode; className?: string }) {
  const reduced = useReducedMotion()
  const fine = useRef(false)

  useEffect(() => {
    fine.current = window.matchMedia("(hover: hover) and (pointer: fine)").matches
  }, [])

  function move(event: MouseEvent<HTMLDivElement>) {
    if (reduced || !fine.current) return
    const box = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - box.left) / box.width - 0.5
    const y = (event.clientY - box.top) / box.height - 0.5
    event.currentTarget.style.transform = `perspective(800px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg)`
  }

  function leave(event: MouseEvent<HTMLDivElement>) {
    event.currentTarget.style.transform = ""
  }

  return (
    <div className={className} onMouseMove={move} onMouseLeave={leave}>
      {children}
    </div>
  )
}
