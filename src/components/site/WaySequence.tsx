'use client'
import { motion } from 'motion/react'
import React, { useState } from 'react'

type Step = { step: string; line: string; detail?: string | null; id?: string | null }

const COLORS = [
  'bg-marigold text-ink',
  'bg-coral text-cream',
  'bg-turquoise text-ink',
  'bg-blush text-maroon',
  'bg-cream text-maroon',
]

/**
 * Discover → Understand → Participate → Connect → Remember.
 * A connected line draws itself as the section enters view; each step is a
 * tab that reveals a short explanation (works by tap, click or arrow keys).
 */
export function WaySequence({ steps, tone = 'dark' }: { steps: Step[]; tone?: 'dark' | 'light' }) {
  const [active, setActive] = useState(0)
  if (!steps.length) return null
  const current = steps[active]
  const text = tone === 'dark' ? 'text-cream' : 'text-ink'

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((a) => (a + 1) % steps.length)
    }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => (a - 1 + steps.length) % steps.length)
    }
  }

  return (
    <div className={text}>
      <div className="relative">
        <svg
          className="absolute left-0 right-0 top-[2.1rem] hidden h-4 w-full md:block"
          preserveAspectRatio="none"
          viewBox="0 0 1000 16"
          aria-hidden
        >
          <motion.path
            d="M10 8 C 120 -4, 220 20, 330 8 S 560 -4, 670 8 S 880 20, 990 8"
            fill="none"
            stroke="currentColor"
            strokeOpacity={0.35}
            strokeWidth={2.5}
            strokeDasharray="6 8"
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.6, ease: 'easeInOut' }}
          />
        </svg>
        <div
          role="tablist"
          aria-label="The Experia Way"
          className="relative grid grid-cols-5 gap-2 md:gap-6"
          onKeyDown={onKey}
        >
          {steps.map((s, i) => {
            const selected = i === active
            return (
              <motion.button
                key={s.id ?? s.step}
                role="tab"
                id={`way-tab-${i}`}
                aria-selected={selected}
                aria-controls="way-panel"
                tabIndex={selected ? 0 : -1}
                onClick={() => setActive(i)}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 + i * 0.15, duration: 0.6 }}
                className="group flex flex-col items-center gap-3 text-center"
              >
                <span
                  className={`flex h-[4.2rem] w-[4.2rem] items-center justify-center rounded-full font-display text-xl font-bold transition-all duration-500 md:h-20 md:w-20 md:text-2xl ${
                    selected
                      ? `${COLORS[i % COLORS.length]} scale-110 shadow-xl`
                      : 'border-2 border-current/30 opacity-70 group-hover:opacity-100'
                  }`}
                >
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span
                  className={`font-display text-sm font-bold transition-opacity sm:text-lg md:text-2xl ${selected ? '' : 'opacity-60'}`}
                >
                  {s.step}
                </span>
              </motion.button>
            )
          })}
        </div>
      </div>

      <div
        id="way-panel"
        role="tabpanel"
        aria-labelledby={`way-tab-${active}`}
        className="mx-auto mt-12 min-h-[9rem] max-w-2xl text-center"
        aria-live="polite"
      >
        <motion.div
          key={active}
          initial={{ opacity: 0, y: 14, filter: 'blur(4px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 0.35 }}
        >
          <p className="font-display text-3xl font-semibold leading-tight md:text-4xl">
            {current.line}
          </p>
          {current.detail && <p className="mt-4 text-lg opacity-75">{current.detail}</p>}
        </motion.div>
      </div>
    </div>
  )
}
