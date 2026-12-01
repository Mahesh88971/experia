'use client'
import { motion, useScroll, useSpring, useTransform } from 'motion/react'
import React, { useRef } from 'react'

/** Oversized words that glide sideways as you scroll past — two rows moving in opposite directions. */
export function ScrollMarquee({ words, tone = 'light' }: { words: string[]; tone?: 'light' | 'dark' }) {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const smooth = useSpring(scrollYProgress, { stiffness: 60, damping: 20, mass: 0.6 })
  const x1 = useTransform(smooth, [0, 1], ['0%', '-28%'])
  const x2 = useTransform(smooth, [0, 1], ['-28%', '0%'])
  const row = [...words, ...words, ...words]
  const dark = tone === 'dark'

  return (
    <section ref={ref} aria-hidden className={`overflow-hidden py-14 md:py-20 ${dark ? 'bg-ink text-cream' : 'bg-cream text-maroon'}`}>
      <motion.div style={{ x: x1 }} className="flex w-max gap-10 whitespace-nowrap will-change-transform">
        {row.map((w, i) => (
          <span key={i} className="flex items-center gap-10 font-display text-[13vw] font-semibold leading-none tracking-[-0.05em] md:text-[9vw]">
            {w}
            <span className="h-4 w-4 rotate-45 bg-marigold md:h-6 md:w-6" />
          </span>
        ))}
      </motion.div>
      <motion.div style={{ x: x2 }} className="mt-2 flex w-max gap-10 whitespace-nowrap will-change-transform">
        {row.map((w, i) => (
          <span key={i} className={`font-serif text-[11vw] italic leading-none md:text-[7.5vw] ${dark ? 'text-marigold' : 'text-coral'}`}>
            {w.toLowerCase()} ·
          </span>
        ))}
      </motion.div>
    </section>
  )
}
