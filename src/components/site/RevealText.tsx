'use client'
import { motion } from 'motion/react'
import React from 'react'

type Props = {
  /** Text with *asterisk* accents rendered as serif italic. */
  text: string
  as?: 'h1' | 'h2' | 'h3' | 'p'
  className?: string
  accentClassName?: string
  delay?: number
  id?: string
}

/** Splits a headline into words that slide up from behind a mask as it scrolls into view. */
export function RevealText({ text, as = 'h2', className = '', accentClassName = 'text-coral', delay = 0, id }: Props) {
  const Tag = motion[as]
  const parts = text.split(/\*(.+?)\*/g)
  let index = 0
  return (
    <Tag
      id={id}
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ staggerChildren: 0.06, delayChildren: delay }}
      aria-label={text.replace(/\*/g, '')}
    >
      {parts.map((part, pi) =>
        part
          .split(/(\s+)/)
          .filter(Boolean)
          .map((word, wi) => {
            if (/^\s+$/.test(word)) return <React.Fragment key={`${pi}-${wi}`}> </React.Fragment>
            const i = index++
            return (
              <span key={`${pi}-${wi}`} aria-hidden className="inline-block overflow-hidden pb-[0.1em] -mb-[0.1em] align-top">
                <motion.span
                  className={`inline-block ${pi % 2 === 1 ? `serif-accent ${accentClassName}` : ''}`}
                  variants={{
                    hidden: { y: '110%', rotate: 4 },
                    show: { y: '0%', rotate: 0, transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: i * 0.05 } },
                  }}
                >
                  {word}
                </motion.span>
              </span>
            )
          }),
      )}
    </Tag>
  )
}

/** Server-safe, CSS-only variant for above-the-fold headlines (no hydration needed). */
export function HeroWords({ text, accentClassName = 'text-marigold', startDelay = 0.15 }: { text: string; accentClassName?: string; startDelay?: number }) {
  const parts = text.split(/\*(.+?)\*/g)
  let i = 0
  return (
    <span className="words" aria-label={text.replace(/\*/g, '')}>
      {parts.map((part, pi) =>
        part
          .split(/(\s+)/)
          .filter(Boolean)
          .map((word, wi) =>
            /^\s+$/.test(word) ? (
              <React.Fragment key={`${pi}-${wi}`}> </React.Fragment>
            ) : (
              <span key={`${pi}-${wi}`} className="w" aria-hidden>
                <span className={pi % 2 === 1 ? `serif-accent ${accentClassName}` : ''} style={{ animationDelay: `${startDelay + i++ * 0.07}s` }}>
                  {word}
                </span>
              </span>
            ),
          ),
      )}
    </span>
  )
}
