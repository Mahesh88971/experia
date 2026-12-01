'use client'
import { motion, useScroll, useTransform } from 'motion/react'
import Link from 'next/link'
import React, { useRef } from 'react'
import type { Home, Media } from '@/payload-types'
import { rel } from '@/lib/format'
import { Icon } from '../site/Icon'
import { Img } from '../site/Img'
import { Magnetic } from '../site/Magnetic'
import { HeroWords } from '../site/RevealText'

const WORDS = ['Make', 'Listen', 'Taste', 'Dance', 'Wander', 'Meet the makers', 'Paint', 'Remember']

export function Hero({ hero }: { hero: Home['hero'] }) {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const imgY = useTransform(scrollYProgress, [0, 1], ['0%', '18%'])
  const textY = useTransform(scrollYProgress, [0, 1], [0, -60])
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0])

  const raw = hero?.headline || "Don't just visit. Be part of it."
  // Without explicit *accents*, the second sentence becomes the serif-italic accent.
  const headline = raw.includes('*') ? raw : raw.replace(/^(.+?\.)\s+(.+)$/, '$1 *$2*')
  const video = hero?.videoUrl && /\.(mp4|webm)(\?|$)/i.test(hero.videoUrl) ? hero.videoUrl : null
  const image = rel<Media>(hero?.image)

  return (
    <section ref={ref} className="grain relative isolate flex min-h-[calc(100svh-4.5rem)] flex-col overflow-hidden bg-maroon-deep text-cream">
      {/* Full-bleed photograph with a slow settle-in zoom and scroll parallax */}
      <motion.div style={{ y: imgY }} className="absolute inset-0 -z-10">
        <div className="anim-kenburns absolute inset-0">
          {video ? (
            <video className="absolute inset-0 h-full w-full object-cover" src={video} autoPlay muted loop playsInline aria-hidden />
          ) : (
            <Img media={image} priority sizes="100vw" size="hero" />
          )}
        </div>
      </motion.div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-maroon-deep via-maroon-deep/45 to-maroon-deep/10" aria-hidden />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-maroon-deep/80 via-maroon-deep/20 to-transparent" aria-hidden />

      <motion.div style={{ y: textY, opacity: fade }} className="container-x relative z-[2] mt-auto pb-28 pt-24 md:pb-32">
        <p className="kicker anim-fade text-marigold">{hero?.eyebrow || 'JIGNASA EXPERIA'}</p>
        <h1 className="display-xl mt-6 max-w-[14ch]">
          <HeroWords text={headline} />
        </h1>
        <div className="mt-10 grid gap-8 md:grid-cols-12 md:items-end">
          <div className="anim-rise md:col-span-6" style={{ animationDelay: '0.7s' }}>
            {hero?.tagline && <p className="font-serif text-2xl italic text-blush md:text-3xl">{hero.tagline}</p>}
            {hero?.body && <p className="mt-3 max-w-md text-base leading-relaxed text-cream/80 md:text-lg">{hero.body}</p>}
          </div>
          <div className="anim-rise flex flex-wrap gap-3 md:col-span-6 md:justify-end" style={{ animationDelay: '0.85s' }}>
            <Magnetic>
              <Link href={hero?.primaryCta?.href || '/experiences'} className="btn btn-primary">
                {hero?.primaryCta?.label || 'Explore Experiences'} <Icon name="arrow" className="arrow h-4 w-4" />
              </Link>
            </Magnetic>
            {hero?.secondaryCta?.label && (
              <Link href={hero.secondaryCta.href || '/our-story'} className="btn btn-ghost text-cream">
                {hero.secondaryCta.label}
              </Link>
            )}
          </div>
        </div>
      </motion.div>

      {image?.caption && (
        <p
          className="anim-fade absolute right-4 top-8 z-[2] hidden max-w-xs text-right font-serif text-sm italic text-cream/60 md:right-14 md:block"
          style={{ animationDelay: '1.2s' }}
        >
          {image.caption}
        </p>
      )}

      {/* Moving band of verbs */}
      <div className="absolute inset-x-0 bottom-0 z-[2] overflow-hidden border-t border-cream/15 py-3.5" aria-hidden>
        <div className="flex w-max animate-marquee gap-10 whitespace-nowrap font-serif text-2xl italic text-cream/85 motion-reduce:animate-none">
          {[...WORDS, ...WORDS].map((w, i) => (
            <span key={i} className="flex items-center gap-10">
              {w}
              <span className="h-1.5 w-1.5 rotate-45 bg-marigold" />
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
