'use client'
import { motion, useScroll, useTransform, type MotionValue } from 'motion/react'
import React, { useEffect, useRef, useState } from 'react'
import type { Media } from '@/payload-types'
import { Img } from '../site/Img'
import { RevealText } from '../site/RevealText'

type Step = { step: string; line: string; detail?: string | null; id?: string | null }

const TONES = ['text-marigold', 'text-coral', 'text-blush', 'text-marigold', 'text-cream']

/**
 * Discover → Understand → Participate → Connect → Remember.
 * Desktop: the section pins and the five steps travel sideways as you scroll.
 * Mobile / reduced motion: a simple vertical sequence.
 */
export function WayScroller({ steps, headline, body, image }: { steps: Step[]; headline: string; body?: string | null; image?: Media | null }) {
  const outer = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const [distance, setDistance] = useState(0)
  const [pinned, setPinned] = useState(false)

  useEffect(() => {
    const mqDesktop = window.matchMedia('(min-width: 1024px)')
    const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    const measure = () => {
      const enabled = mqDesktop.matches && !mqReduce.matches
      setPinned(enabled)
      if (track.current) setDistance(Math.max(0, track.current.scrollWidth - window.innerWidth))
    }
    measure()
    window.addEventListener('resize', measure)
    mqDesktop.addEventListener('change', measure)
    return () => {
      window.removeEventListener('resize', measure)
      mqDesktop.removeEventListener('change', measure)
    }
  }, [steps.length])

  const { scrollYProgress } = useScroll({ target: outer, offset: ['start start', 'end end'] })
  const x = useTransform(scrollYProgress, [0, 1], [0, -distance])

  if (!steps.length) return null

  return (
    <section
      ref={outer}
      className="relative bg-turquoise-deep text-cream"
      style={pinned ? { height: `calc(100vh + ${distance}px)` } : undefined}
      aria-label="The Experia Way"
    >
      <div className={`relative isolate ${pinned ? 'sticky top-0 flex h-screen flex-col justify-center overflow-hidden' : 'overflow-hidden py-24'}`}>
        {/* A still photograph behind the journey; the glass cards slide across it */}
        {image && (
          <div className="absolute inset-0 -z-10" aria-hidden>
            <Img media={image} sizes="100vw" size="hero" />
            <div className="absolute inset-0 bg-gradient-to-b from-turquoise-deep/85 via-turquoise-deep/55 to-turquoise-deep/85" />
          </div>
        )}
        <div className="container-x">
          <p className="kicker text-marigold">The Experia Way</p>
          <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:items-end">
            <RevealText className="display-lg lg:col-span-8" accentClassName="text-marigold" text={headline} />
            {body && <p className="text-cream/70 lg:col-span-4">{body}</p>}
          </div>
        </div>

        <motion.div
          ref={track}
          style={pinned ? { x } : undefined}
          className={pinned ? 'mt-14 flex w-max gap-6 pl-14 pr-[20vw]' : 'container-x mt-12 grid gap-4'}
        >
          {steps.map((s, i) => (
            <WayCard key={s.id ?? s.step} step={s} i={i} total={steps.length} progress={scrollYProgress} pinned={pinned} />
          ))}
        </motion.div>

        {pinned && <ProgressDots count={steps.length} progress={scrollYProgress} />}
      </div>
    </section>
  )
}

function WayCard({ step, i, total, progress, pinned }: { step: Step; i: number; total: number; progress: MotionValue<number>; pinned: boolean }) {
  // Each card brightens as it reaches the centre of the journey.
  const centre = total > 1 ? i / (total - 1) : 0
  const opacity = useTransform(progress, [centre - 0.35, centre, centre + 0.35], [0.45, 1, 0.45])
  return (
    <motion.article
      style={pinned ? { opacity } : undefined}
      initial={pinned ? false : { opacity: 0, y: 30 }}
      whileInView={pinned ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className={`glass flex flex-col justify-between rounded-2xl p-8 [--glass-blur:12px] ${pinned ? 'h-[23rem] w-[30rem]' : 'min-h-[14rem]'}`}
    >
      <div className="flex items-center justify-between">
        <span className="font-serif text-2xl italic text-cream/60">0{i + 1}</span>
        {i < total - 1 && <span className="h-px w-24 bg-cream/25" aria-hidden />}
      </div>
      <div>
        <h3 className={`font-display text-6xl font-semibold tracking-[-0.04em] md:text-7xl ${TONES[i % TONES.length]}`}>{step.step}</h3>
        <p className="mt-4 font-serif text-2xl italic leading-snug">{step.line}</p>
        {step.detail && <p className="mt-2 text-cream/65">{step.detail}</p>}
      </div>
    </motion.article>
  )
}

function ProgressDots({ count, progress }: { count: number; progress: MotionValue<number> }) {
  const width = useTransform(progress, [0, 1], ['0%', '100%'])
  return (
    <div className="container-x mt-12">
      <div className="relative h-px w-full bg-cream/20" aria-hidden>
        <motion.div style={{ width }} className="absolute inset-y-0 left-0 bg-marigold" />
        {Array.from({ length: count }, (_, i) => (
          <span key={i} className="absolute top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-cream/60" style={{ left: `${(i / Math.max(1, count - 1)) * 100}%` }} />
        ))}
      </div>
    </div>
  )
}
