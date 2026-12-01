'use client'
import { motion, useScroll, useTransform } from 'motion/react'
import Link from 'next/link'
import React, { useRef } from 'react'
import type { Home } from '@/payload-types'
import { Img } from '../site/Img'

const WORDS = ['Make', 'Listen', 'Taste', 'Dance', 'Wander', 'Meet the makers', 'Paint', 'Remember']

export function Hero({ hero }: { hero: Home['hero'] }) {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const imgScale = useTransform(scrollYProgress, [0, 1], [1, 1.12])
  const textY = useTransform(scrollYProgress, [0, 1], [0, 80])

  const headline = hero?.headline || "Don't just visit. Be part of it."
  const [first, ...rest] = headline.split('. ')
  const video = hero?.videoUrl && /\.(mp4|webm)(\?|$)/i.test(hero.videoUrl) ? hero.videoUrl : null

  return (
    <section ref={ref} className="relative isolate overflow-hidden bg-maroon text-cream">
      <div className="container-x relative grid min-h-[calc(100svh-4.5rem)] items-center gap-10 pb-28 pt-10 lg:grid-cols-12 lg:pt-0">
        <motion.div style={{ y: textY }} className="relative z-10 lg:col-span-7">
          <p className="kicker anim-fade text-marigold">{hero?.eyebrow || 'JIGNASA EXPERIA'}</p>
          <h1 className="display-xl mt-6">
            <span className="anim-rise block" style={{ animationDelay: '0.1s' }}>
              {rest.length ? `${first}.` : headline}
            </span>
            {rest.length > 0 && (
              <span className="anim-rise block italic text-marigold" style={{ animationDelay: '0.25s' }}>
                {rest.join('. ')}
              </span>
            )}
          </h1>
          <div className="anim-fade" style={{ animationDelay: '0.5s' }}>
            {hero?.tagline && <p className="mt-7 font-display text-2xl font-semibold text-blush md:text-3xl">{hero.tagline}</p>}
            {hero?.body && <p className="mt-4 max-w-xl text-lg text-cream/80">{hero.body}</p>}
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href={hero?.primaryCta?.href || '/experiences'} className="btn btn-primary">
                {hero?.primaryCta?.label || 'Explore Experiences'} <span aria-hidden>→</span>
              </Link>
              {hero?.secondaryCta?.label && (
                <Link href={hero.secondaryCta.href || '/our-story'} className="btn btn-ghost text-cream">
                  {hero.secondaryCta.label}
                </Link>
              )}
            </div>
          </div>
        </motion.div>

        {/* Layered, asymmetric image frame */}
        <div className="relative lg:col-span-5 lg:h-[78svh]">
          <div
            style={{ animationDelay: '0.15s' }}
            className="anim-clip relative aspect-[4/5] overflow-hidden rounded-[3rem_0.75rem_3rem_3rem] lg:absolute lg:inset-0 lg:aspect-auto"
          >
            <motion.div style={{ scale: imgScale }} className="absolute inset-0">
              {video ? (
                <video
                  className="absolute inset-0 h-full w-full object-cover motion-reduce:hidden"
                  src={video}
                  autoPlay
                  muted
                  loop
                  playsInline
                  aria-hidden
                />
              ) : null}
              <div className={video ? 'hidden motion-reduce:block' : ''}>
                <Img media={hero?.image} priority sizes="(min-width: 1024px) 42vw, 100vw" size="hero" />
              </div>
            </motion.div>
          </div>
          <div
            aria-hidden
            style={{ animationDelay: '0.9s' }}
            className="anim-pop absolute -left-6 bottom-10 flex h-28 w-28 items-center justify-center rounded-full bg-coral text-center font-display text-sm font-bold leading-tight text-cream shadow-2xl md:h-32 md:w-32 md:text-base"
          >
            Culture
            <br />
            you can
            <br />
            touch
          </div>
          <div aria-hidden className="absolute -right-3 -top-3 h-20 w-20 rounded-full border-[6px] border-turquoise" />
        </div>
      </div>

      {/* Moving band of verbs */}
      <div className="absolute bottom-0 left-0 right-0 overflow-hidden border-t border-cream/15 bg-maroon-deep/60 py-4" aria-hidden>
        <div className="flex w-max animate-marquee gap-10 whitespace-nowrap font-display text-2xl font-semibold text-cream/80 motion-reduce:animate-none">
          {[...WORDS, ...WORDS].map((w, i) => (
            <span key={i} className="flex items-center gap-10">
              {w}
              <span className={['text-marigold', 'text-coral', 'text-turquoise'][i % 3]}>✦</span>
            </span>
          ))}
        </div>
      </div>

      <a
        href="#hello"
        className="absolute bottom-20 right-6 hidden flex-col items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-cream/70 hover:text-cream md:flex"
      >
        Scroll
        <span className="relative h-10 w-[2px] overflow-hidden bg-cream/20">
          <span className="absolute inset-x-0 top-0 h-4 animate-[scrollcue_1.8s_ease-in-out_infinite] bg-marigold motion-reduce:animate-none" />
        </span>
      </a>
      <style>{`@keyframes scrollcue{0%{transform:translateY(-100%)}100%{transform:translateY(260%)}}`}</style>
    </section>
  )
}
