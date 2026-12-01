'use client'
import Lenis from 'lenis'
import { MotionConfig, motion, useScroll, useSpring } from 'motion/react'
import { usePathname } from 'next/navigation'
import React, { useEffect, useRef, useState } from 'react'

/**
 * Site-wide motion layer:
 *  - honours prefers-reduced-motion for every animation
 *  - Lenis smooth scrolling (disabled for reduced motion and touch devices)
 *  - a fine gold scroll-progress line
 *  - a "View" cursor label on elements marked data-cursor (fine pointers only)
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const lenisRef = useRef<Lenis | null>(null)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const coarse = window.matchMedia('(pointer: coarse)').matches
    if (reduce || coarse) return
    // lerp-based easing feels the most natural on wheels and trackpads alike.
    const lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 1, anchors: { offset: -90 } })
    lenisRef.current = lenis
    let raf = 0
    const loop = (t: number) => {
      lenis.raf(t)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [])

  // Start each new page at the top (Lenis keeps its own scroll position).
  useEffect(() => {
    if (window.location.hash) return
    lenisRef.current?.scrollTo(0, { immediate: true })
  }, [pathname])

  return (
    <MotionConfig reducedMotion="user">
      <ScrollProgress />
      {children}
      <CursorLabel />
    </MotionConfig>
  )
}

function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 })
  return (
    <motion.div
      aria-hidden
      style={{ scaleX }}
      className="pointer-events-none fixed inset-x-0 top-0 z-[95] h-[2px] origin-left bg-marigold"
    />
  )
}

function CursorLabel() {
  const ref = useRef<HTMLDivElement>(null)
  const [label, setLabel] = useState<string | null>(null)

  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let x = 0,
      y = 0,
      cx = 0,
      cy = 0,
      raf = 0
    const move = (e: PointerEvent) => {
      x = e.clientX
      y = e.clientY
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-cursor]')
      setLabel(target ? target.dataset.cursor || 'View' : null)
    }
    const tick = () => {
      cx += (x - cx) * 0.18
      cy += (y - cy) * 0.18
      if (ref.current) ref.current.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%)`
      raf = requestAnimationFrame(tick)
    }
    window.addEventListener('pointermove', move, { passive: true })
    raf = requestAnimationFrame(tick)
    return () => {
      window.removeEventListener('pointermove', move)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div ref={ref} aria-hidden className="pointer-events-none fixed left-0 top-0 z-[96] hidden [@media(pointer:fine)]:block">
      <div
        className={`glass flex h-24 w-24 items-center justify-center rounded-full bg-marigold/30 font-serif text-xl italic text-cream transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          label ? 'scale-100 opacity-100' : 'scale-0 opacity-0'
        }`}
      >
        {label}
      </div>
    </div>
  )
}
