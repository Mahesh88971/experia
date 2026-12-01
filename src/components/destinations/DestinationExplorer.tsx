'use client'
import { motion, type PanInfo } from 'motion/react'
import Link from 'next/link'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ExperienceCardData } from '@/lib/cards'
import type { Media } from '@/payload-types'
import { isSafeHttpUrl } from '@/lib/format'
import { ExperienceCard } from '../site/ExperienceCard'
import { HorizontalCarousel } from '../site/HorizontalCarousel'
import { Img } from '../site/Img'
import { Prose } from '../site/Prose'

export type DestinationView = {
  id: number
  slug: string
  name: string
  shortName?: string | null
  subtitle?: string | null
  intro: string
  story?: string | null
  highlights: { title: string; text?: string | null }[]
  heroImage: Media | null
  cardImage: Media | null
  heroVideoUrl?: string | null
  gettingHere: {
    airport?: string | null
    railway?: string | null
    localTransport?: string | null
    mapUrl?: string | null
  }
}

const ACCENTS = ['bg-marigold', 'bg-coral', 'bg-turquoise', 'bg-blush']

export function DestinationExplorer({
  destinations,
  cards,
  initialSlug,
}: {
  destinations: DestinationView[]
  cards: ExperienceCardData[]
  initialSlug?: string
}) {
  const n = destinations.length
  const initialIndex = Math.max(
    0,
    destinations.findIndex((d) => d.slug === initialSlug),
  )
  const [index, setIndex] = useState(initialIndex)
  const dragged = useRef(false)
  const selected = destinations[index]

  const select = useCallback(
    (i: number) => {
      const next = ((i % n) + n) % n
      setIndex(next)
    },
    [n],
  )

  // Keep the address bar shareable without a page reload.
  useEffect(() => {
    if (!selected) return
    const path = `/destinations/${selected.slug}`
    if (window.location.pathname !== path) window.history.replaceState(null, '', path)
  }, [selected])

  const experiences = useMemo(
    () => cards.filter((c) => c.destination?.slug === selected?.slug),
    [cards, selected?.slug],
  )

  if (!n || !selected) {
    return (
      <p className="container-x py-24 text-center text-lg">New destinations are on their way.</p>
    )
  }

  /** Circular offset so neighbours always flank the centre card. */
  const offsetOf = (i: number) => {
    let off = i - index
    if (off > n / 2) off -= n
    if (off < -n / 2) off += n
    return off
  }

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -50 || info.velocity.x < -400) select(index + 1)
    else if (info.offset.x > 50 || info.velocity.x > 400) select(index - 1)
    setTimeout(() => (dragged.current = false), 0)
  }

  return (
    <>
      {/* ── Section A: centre-focused selector ── */}
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label="Choose a destination"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') {
            e.preventDefault()
            select(index + 1)
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault()
            select(index - 1)
          }
        }}
        className="relative mx-auto max-w-[100rem] overflow-x-clip rounded-3xl py-6"
      >
        <motion.div
          className="relative h-[24rem] touch-pan-y select-none sm:h-[28rem] lg:h-[32rem]"
          drag={n > 1 ? 'x' : false}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.18}
          dragSnapToOrigin
          onDragStart={() => (dragged.current = true)}
          onDragEnd={onDragEnd}
        >
          {destinations.map((d, i) => {
            const off = offsetOf(i)
            const isCenter = off === 0
            const far = Math.abs(off) > 1
            return (
              <motion.button
                key={d.id}
                type="button"
                onClick={() => {
                  if (!dragged.current) select(i)
                }}
                aria-label={isCenter ? `${d.name} — selected` : `Show ${d.name}`}
                aria-current={isCenter ? 'true' : undefined}
                tabIndex={far ? -1 : 0}
                initial={false}
                animate={{
                  x: `calc(-50% + ${off * 82}%)`,
                  scale: isCenter ? 1 : 0.8,
                  opacity: far ? 0 : isCenter ? 1 : 0.55,
                  filter: isCenter
                    ? 'saturate(1) brightness(1)'
                    : 'saturate(0.55) brightness(0.85)',
                }}
                transition={{ type: 'spring', stiffness: 260, damping: 32 }}
                style={{ zIndex: 10 - Math.abs(off), pointerEvents: far ? 'none' : 'auto' }}
                className="absolute left-1/2 top-0 h-full w-[68vw] overflow-hidden rounded-[2.5rem] text-left shadow-[0_30px_60px_-25px_rgba(40,35,42,0.55)] sm:w-[52vw] lg:w-[34rem]"
              >
                <Img
                  media={d.cardImage ?? d.heroImage}
                  sizes="(min-width: 1024px) 34rem, 70vw"
                  size="card"
                  quietPlaceholder={!isCenter}
                />
                <span
                  className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/10 to-transparent"
                  aria-hidden
                />
                <span className="absolute inset-x-0 bottom-0 p-6 text-cream md:p-8">
                  <span className={`chip ${ACCENTS[i % ACCENTS.length]} text-ink`}>
                    {String(i + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}
                  </span>
                  <span className="mt-3 block font-display text-3xl font-bold leading-none md:text-5xl">
                    {d.name}
                  </span>
                  {d.subtitle && (
                    <span
                      className={`mt-2 block font-display text-lg italic text-blush transition-opacity ${isCenter ? 'opacity-100' : 'opacity-0'}`}
                    >
                      {d.subtitle}
                    </span>
                  )}
                </span>
              </motion.button>
            )
          })}
        </motion.div>

        {n > 1 && (
          <div className="mt-8 flex items-center justify-center gap-5">
            <button
              type="button"
              onClick={() => select(index - 1)}
              aria-label="Previous destination"
              className="flex h-12 w-12 items-center justify-center rounded-full border-[1.5px] border-maroon text-lg font-bold text-maroon transition hover:bg-maroon hover:text-cream"
            >
              ←
            </button>
            <div className="flex gap-2" role="group" aria-label="Destinations">
              {destinations.map((d, i) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => select(i)}
                  aria-label={d.name}
                  aria-pressed={i === index}
                  className={`h-2.5 rounded-full transition-all duration-500 ${i === index ? 'w-10 bg-maroon' : 'w-2.5 bg-maroon/25 hover:bg-maroon/50'}`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => select(index + 1)}
              aria-label="Next destination"
              className="flex h-12 w-12 items-center justify-center rounded-full border-[1.5px] border-maroon text-lg font-bold text-maroon transition hover:bg-maroon hover:text-cream"
            >
              →
            </button>
          </div>
        )}
        <p className="sr-only" aria-live="polite">
          Showing {selected.name}
        </p>
      </div>

      {/* ── Sections B–D: everything below follows the selection ── */}
      {/* Keyed remount: content swaps instantly, then animates in (never blocked by an exit animation). */}
      <motion.div
        key={selected.slug}
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* B — story */}
        <section
          aria-labelledby="dest-title"
          className="container-x mt-24 grid gap-12 lg:grid-cols-12"
        >
          <div className="lg:col-span-5">
            <p className="kicker text-coral">Destination {String(index + 1).padStart(2, '0')}</p>
            <h2 id="dest-title" className="display-lg mt-5 text-maroon">
              {selected.name}
            </h2>
            {selected.subtitle && (
              <p className="mt-4 font-display text-2xl italic text-rose md:text-3xl">
                {selected.subtitle}
              </p>
            )}
            <p className="mt-7 text-lg leading-relaxed text-ink">{selected.intro}</p>
            <Prose text={selected.story} className="mt-5 text-ink-soft" />
          </div>
          <div className="relative lg:col-span-7">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[3rem_0.75rem_3rem_3rem] lg:aspect-[16/11]">
              {selected.heroVideoUrl && /\.(mp4|webm)(\?|$)/i.test(selected.heroVideoUrl) ? (
                <video
                  className="absolute inset-0 h-full w-full object-cover"
                  src={selected.heroVideoUrl}
                  autoPlay
                  muted
                  loop
                  playsInline
                  aria-hidden
                />
              ) : (
                <Img
                  media={selected.heroImage}
                  sizes="(min-width: 1024px) 55vw, 100vw"
                  size="hero"
                />
              )}
            </div>
            <div
              aria-hidden
              className="absolute -bottom-5 -left-5 h-20 w-20 rounded-full bg-marigold"
            />
          </div>
        </section>

        {selected.highlights.length > 0 && (
          <section aria-label="Cultural highlights" className="container-x mt-16">
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {selected.highlights.map((h, i) => (
                <li key={i} className="rounded-[1.75rem] bg-cream-deep p-6">
                  <span
                    className={`mb-4 block h-2 w-10 rounded-full ${ACCENTS[i % ACCENTS.length]}`}
                    aria-hidden
                  />
                  <h3 className="font-display text-xl font-bold text-ink">{h.title}</h3>
                  {h.text && <p className="mt-2 text-sm text-ink-soft">{h.text}</p>}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* C — getting here */}
        <GettingHere info={selected.gettingHere} name={selected.shortName || selected.name} />

        {/* D — experiences in this destination (independent carousel) */}
        <section aria-labelledby="dest-exp" className="mt-24 bg-cream-deep/60 py-20">
          <div className="container-x">
            <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="kicker text-turquoise-deep">Experiences in this destination</p>
                <h2 id="dest-exp" className="display-md mt-4 text-ink">
                  Step into {selected.shortName || selected.name}
                </h2>
              </div>
              <Link
                href={`/experiences?destination=${selected.slug}`}
                className="link-underline font-extrabold text-maroon"
              >
                See all in the catalogue →
              </Link>
            </div>
            {experiences.length ? (
              <HorizontalCarousel key={selected.slug} label={`Experiences in ${selected.name}`}>
                {experiences.map((c, i) => (
                  <ExperienceCard
                    key={c.id}
                    exp={c}
                    variant={(['tall', 'square', 'wide'] as const)[i % 3]}
                  />
                ))}
              </HorizontalCarousel>
            ) : (
              <div className="rounded-[2rem] border-2 border-dashed border-maroon/25 p-10 text-center">
                <p className="font-display text-2xl font-bold text-maroon">
                  New experiences are being curated here.
                </p>
                <p className="mt-2 text-ink-soft">
                  Want something specific in {selected.name}?{' '}
                  <Link href="/experiences#private" className="font-bold text-maroon underline">
                    Ask us about a private experience
                  </Link>
                  .
                </p>
              </div>
            )}
          </div>
        </section>
      </motion.div>
    </>
  )
}

function GettingHere({ info, name }: { info: DestinationView['gettingHere']; name: string }) {
  const items = [
    { label: 'Nearest airport', value: info.airport, icon: '✈' },
    { label: 'Main railway station', value: info.railway, icon: '🚉' },
    { label: 'Getting around', value: info.localTransport, icon: '🛺' },
  ].filter((i) => i.value)
  if (!items.length && !info.mapUrl) return null
  return (
    <section aria-labelledby="getting-here" className="container-x mt-20">
      <div className="grid gap-6 rounded-[2.5rem] bg-maroon p-8 text-cream md:grid-cols-12 md:p-12">
        <div className="md:col-span-4">
          <p className="kicker text-marigold">Getting here</p>
          <h2 id="getting-here" className="display-md mt-4">
            Reaching {name}
          </h2>
          {isSafeHttpUrl(info.mapUrl) && (
            <a
              href={info.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary mt-6 !min-h-11 text-sm"
            >
              Open map <span aria-hidden>↗</span>
            </a>
          )}
        </div>
        <dl className="grid gap-4 sm:grid-cols-3 md:col-span-8">
          {items.map((i) => (
            <div key={i.label} className="rounded-3xl bg-cream/8 p-6 ring-1 ring-cream/15">
              <dt className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.16em] text-blush">
                <span aria-hidden>{i.icon}</span> {i.label}
              </dt>
              <dd className="mt-3 font-semibold leading-snug">{i.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
