'use client'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Icon } from './Icon'

type Props = {
  label: string
  children: React.ReactNode[]
  /** Tailwind width classes for each slide. */
  slideClassName?: string
  tone?: 'light' | 'dark'
  className?: string
}

/**
 * Native scroll-snap carousel: touch swipe for free, plus mouse-drag,
 * keyboard arrows and visible prev/next controls. It owns its own scroll
 * container, so swiping it never affects any other carousel on the page.
 */
export function HorizontalCarousel({
  label,
  children,
  slideClassName = 'w-[82%] sm:w-[46%] lg:w-[31%]',
  tone = 'light',
  className = '',
}: Props) {
  const track = useRef<HTMLDivElement>(null)
  const [progress, setProgress] = useState(0)
  const [edges, setEdges] = useState({ start: true, end: false })
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null)

  const update = useCallback(() => {
    const el = track.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    setProgress(max > 0 ? el.scrollLeft / max : 1)
    setEdges({ start: el.scrollLeft <= 4, end: el.scrollLeft >= max - 4 })
  }, [])

  useEffect(() => {
    update()
    const el = track.current
    if (!el) return
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [update, children.length])

  const step = (dir: 1 | -1) => {
    const el = track.current
    if (!el) return
    const slide = el.querySelector<HTMLElement>('[data-slide]')
    const amount = slide ? slide.offsetWidth + 24 : el.clientWidth * 0.8
    el.scrollBy({ left: dir * amount, behavior: 'smooth' })
  }

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || !track.current) return
    drag.current = { x: e.clientX, left: track.current.scrollLeft, moved: false }
  }
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current
    const el = track.current
    if (!d || !el) return
    const dx = e.clientX - d.x
    if (Math.abs(dx) > 5 && !d.moved) {
      d.moved = true
      el.style.scrollSnapType = 'none'
      el.setPointerCapture(e.pointerId)
    }
    if (d.moved) el.scrollLeft = d.left - dx
  }
  const endDrag = (e: React.PointerEvent) => {
    const d = drag.current
    const el = track.current
    drag.current = null
    if (!d || !el) return
    if (d.moved) {
      el.releasePointerCapture?.(e.pointerId)
      el.style.scrollSnapType = ''
      // Swallow the click that follows a drag so cards don't open accidentally.
      const block = (ev: MouseEvent) => {
        ev.preventDefault()
        ev.stopPropagation()
      }
      el.addEventListener('click', block, { capture: true, once: true })
      setTimeout(() => el.removeEventListener('click', block, { capture: true }), 50)
    }
  }

  const btn =
    tone === 'dark'
      ? 'border-cream/40 text-cream hover:bg-cream hover:text-maroon'
      : 'border-ink/20 text-ink hover:bg-maroon hover:text-cream hover:border-maroon'

  return (
    <div className={className}>
      <div
        ref={track}
        role="region"
        aria-roledescription="carousel"
        aria-label={label}
        tabIndex={0}
        onScroll={update}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') {
            e.preventDefault()
            step(1)
          }
          if (e.key === 'ArrowLeft') {
            e.preventDefault()
            step(-1)
          }
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-6 overflow-x-auto overscroll-x-contain scroll-px-4 px-4 pb-4 sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:-mx-12 lg:scroll-px-12 lg:px-12 cursor-grab active:cursor-grabbing"
      >
        {children.map((child, i) => (
          <div
            key={i}
            data-slide
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${children.length}`}
            className={`shrink-0 snap-start ${slideClassName}`}
          >
            {child}
          </div>
        ))}
      </div>

      <div className="mt-6 flex items-center gap-5">
        <div className={`h-[3px] flex-1 overflow-hidden rounded-full ${tone === 'dark' ? 'bg-cream/20' : 'bg-ink/10'}`} aria-hidden>
          <div
            className={`h-full rounded-full transition-[width] duration-300 ${tone === 'dark' ? 'bg-marigold' : 'bg-maroon'}`}
            style={{ width: `${Math.max(8, progress * 100)}%` }}
          />
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => step(-1)}
            disabled={edges.start}
            aria-label={`Previous — ${label}`}
            className={`flex h-12 w-12 items-center justify-center rounded-full border-[1.5px] text-lg font-bold transition disabled:opacity-30 ${btn}`}
          ><Icon name="arrowLeft" className="h-5 w-5" /></button>
          <button
            type="button"
            onClick={() => step(1)}
            disabled={edges.end}
            aria-label={`Next — ${label}`}
            className={`flex h-12 w-12 items-center justify-center rounded-full border-[1.5px] text-lg font-bold transition disabled:opacity-30 ${btn}`}
          ><Icon name="arrow" className="h-5 w-5" /></button>
        </div>
      </div>
    </div>
  )
}
