'use client'
import { AnimatePresence, motion } from 'motion/react'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import type { Media } from '@/payload-types'
import { Img } from '../site/Img'
import { Icon } from '../site/Icon'

type Item = { image: Media; caption?: string | null }

const SPANS = ['md:col-span-2 md:row-span-2', '', '', 'md:row-span-2', '', 'md:col-span-2']

/** Editorial mosaic + accessible lightbox (Esc to close, arrows to move, focus returned). */
export function Gallery({ items, label = 'Experience gallery' }: { items: Item[]; label?: string }) {
  const [open, setOpen] = useState<number | null>(null)
  const lastTrigger = useRef<HTMLButtonElement | null>(null)
  const closeBtn = useRef<HTMLButtonElement>(null)

  const close = useCallback(() => {
    setOpen(null)
    lastTrigger.current?.focus()
  }, [])
  const move = useCallback((d: number) => setOpen((o) => (o === null ? o : (o + d + items.length) % items.length)), [items.length])

  useEffect(() => {
    if (open === null) return
    closeBtn.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowRight') move(1)
      if (e.key === 'ArrowLeft') move(-1)
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, close, move])

  if (!items.length) return null
  const current = open !== null ? items[open] : null

  return (
    <>
      <ul aria-label={label} className="grid auto-rows-[11rem] grid-cols-2 gap-3 md:auto-rows-[13rem] md:grid-cols-4">
        {items.map((it, i) => (
          <li key={i} className={SPANS[i % SPANS.length]}>
            <button
              type="button"
              onClick={(e) => {
                lastTrigger.current = e.currentTarget
                setOpen(i)
              }}
              className="group relative block h-full w-full overflow-hidden rounded-2xl"
              aria-label={`Open photo: ${it.caption || it.image.alt}`}
            >
              <span className="absolute inset-0 transition-transform duration-700 group-hover:scale-105">
                <Img media={it.image} sizes="(min-width: 768px) 40vw, 50vw" size="card" quietPlaceholder={i > 0} />
              </span>
              <span className="absolute inset-0 bg-ink/0 transition-colors group-hover:bg-ink/15" aria-hidden />
            </button>
          </li>
        ))}
      </ul>

      <AnimatePresence>
        {current && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Photo viewer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex flex-col bg-ink/95 p-4 text-cream backdrop-blur md:p-10"
            onClick={(e) => e.target === e.currentTarget && close()}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-cream/70">
                {(open ?? 0) + 1} / {items.length}
              </span>
              <button ref={closeBtn} type="button" onClick={close} className="flex h-12 w-12 items-center justify-center rounded-full bg-cream/10 text-2xl hover:bg-cream/20" aria-label="Close photo viewer">
                ×
              </button>
            </div>
            <motion.figure key={open} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="relative my-4 flex-1">
              <div className="relative h-full w-full">
                <Img media={current.image} sizes="100vw" size="hero" className="!object-contain" />
              </div>
            </motion.figure>
            <div className="flex items-center justify-between gap-4">
              <button type="button" onClick={() => move(-1)} className="flex h-12 w-12 items-center justify-center rounded-full bg-cream/10 text-xl hover:bg-cream/20" aria-label="Previous photo"><Icon name="arrowLeft" className="h-5 w-5" /></button>
              <p className="flex-1 text-center text-sm text-cream/85">{current.caption || current.image.caption || current.image.alt}</p>
              <button type="button" onClick={() => move(1)} className="flex h-12 w-12 items-center justify-center rounded-full bg-cream/10 text-xl hover:bg-cream/20" aria-label="Next photo"><Icon name="arrow" className="h-5 w-5" /></button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
