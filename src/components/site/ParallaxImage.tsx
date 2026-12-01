'use client'
import { motion, useInView, useScroll, useTransform } from 'motion/react'
import React, { useRef } from 'react'
import type { Media } from '@/payload-types'
import type { Rel } from '@/lib/format'
import { Img } from './Img'

type Props = {
  media: Rel<Media>
  className?: string
  sizes?: string
  size?: 'thumb' | 'card' | 'hero'
  /** How far the image drifts inside its frame, in % of its height. */
  strength?: number
  /** Wipe the frame open from the bottom when it first enters the view. */
  reveal?: boolean
  priority?: boolean
}

/**
 * Image that drifts gently inside its frame as the page scrolls, and
 * (optionally) is unveiled with a clip-path wipe the first time it appears.
 * The outer frame is what's observed — it is never clipped itself, so the
 * reveal fires reliably even after fast scrolls or anchor jumps.
 */
export function ParallaxImage({ media, className = '', sizes, size = 'card', strength = 8, reveal = true, priority }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.05 })
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [`-${strength}%`, `${strength}%`])
  // Only default to `relative` when the caller didn't position the frame itself —
  // otherwise `relative` would silently override an `absolute` placement.
  const positioned = /(^|\s)(absolute|fixed|sticky)(\s|$)/.test(className)

  return (
    <div ref={ref} className={`${positioned ? '' : 'relative'} overflow-hidden ${className}`}>
      <motion.div
        className="absolute inset-0"
        initial={reveal && !priority ? { clipPath: 'inset(100% 0% 0% 0%)' } : false}
        animate={reveal && !priority && inView ? { clipPath: 'inset(0% 0% 0% 0%)' } : undefined}
        transition={{ duration: 1.3, ease: [0.16, 1, 0.3, 1] }}
      >
        <motion.div style={{ y }} className="absolute -inset-y-[12%] inset-x-0 will-change-transform">
          <Img media={media} sizes={sizes} size={size} priority={priority} />
        </motion.div>
      </motion.div>
    </div>
  )
}
