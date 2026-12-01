import Link from 'next/link'
import React from 'react'
import type { Destination, Home, Mood } from '@/payload-types'
import type { ExperienceCardData } from '@/lib/cards'
import { rel } from '@/lib/format'
import { ExperienceCard, type CardVariant } from '../site/ExperienceCard'
import { HorizontalCarousel } from '../site/HorizontalCarousel'
import { Img } from '../site/Img'
import { Reveal } from '../site/Reveal'

const ACCENT: Record<string, string> = {
  maroon: 'bg-maroon',
  marigold: 'bg-marigold',
  coral: 'bg-coral',
  turquoise: 'bg-turquoise',
  blush: 'bg-blush',
}

/** Wrap one word of a headline in the scribble underline (the CMS marks it with *asterisks*). */
export function Highlight({ text, className = '' }: { text: string; className?: string }) {
  const parts = text.split(/\*(.+?)\*/g)
  return (
    <>
      {parts.map((p, i) =>
        i % 2 === 1 ? (
          <span key={i} className={`scribble relative z-0 ${className}`}>
            {p}
          </span>
        ) : (
          <React.Fragment key={i}>{p}</React.Fragment>
        ),
      )}
    </>
  )
}

// ── Chapter 02 ─────────────────────────────────────────────
export function HelloSection({ intro }: { intro: Home['intro'] }) {
  return (
    <section id="hello" className="relative overflow-hidden py-24 md:py-36">
      <div className="container-x grid items-center gap-14 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <Reveal>
            <p className="kicker text-coral">{intro?.kicker || 'Hello, Experia'}</p>
            <h2 className="display-lg mt-6 text-maroon">
              <Highlight text={intro?.headline || "There's a story behind every place. We take you *inside* it."} />
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-8 max-w-xl text-lg leading-relaxed text-ink-soft">{intro?.body}</p>
            {intro?.pullQuote && (
              <p className="mt-8 max-w-lg border-l-4 border-turquoise pl-5 font-display text-2xl font-semibold leading-snug text-ink">
                {intro.pullQuote}
              </p>
            )}
          </Reveal>
        </div>
        <div className="relative h-[30rem] sm:h-[38rem] lg:col-span-6">
          <Reveal className="absolute right-0 top-0 h-[82%] w-[72%] overflow-hidden rounded-[3rem_0.75rem_3rem_3rem]" y={50}>
            <Img media={intro?.image} sizes="(min-width: 1024px) 36vw, 72vw" size="card" />
          </Reveal>
          <Reveal
            className="absolute bottom-0 left-0 h-[48%] w-[50%] overflow-hidden rounded-[0.75rem_3rem_3rem_3rem] border-[10px] border-cream"
            delay={0.2}
            y={70}
          >
            <Img media={intro?.secondaryImage} sizes="(min-width: 1024px) 25vw, 50vw" size="card" />
          </Reveal>
          <div aria-hidden className="absolute bottom-[38%] left-[42%] h-16 w-16 rounded-full bg-marigold" />
        </div>
      </div>
    </section>
  )
}

// ── Chapter 03 ─────────────────────────────────────────────
// Bento of six on a 12-column grid: [5×2 | 7] / [3 | 4] / [7 | 5]
const TILE_LAYOUT = [
  'md:col-span-5 md:row-span-2',
  'md:col-span-7',
  'md:col-span-3',
  'md:col-span-4',
  'md:col-span-7',
  'md:col-span-5',
]

export function CuriositySection({ curiosity, moods }: { curiosity: Home['curiosity']; moods: Mood[] }) {
  const tiles = moods.filter((m) => m.showOnHome)
  if (!tiles.length) return null
  return (
    <section className="bg-cream-deep/60 py-24 md:py-32">
      <div className="container-x">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <Reveal>
            <p className="kicker text-turquoise-deep">Follow your curiosity</p>
            <h2 className="display-lg mt-5 max-w-3xl text-ink">
              <Highlight text={curiosity?.headline || 'What are you in the *mood* for?'} />
            </h2>
          </Reveal>
          <Reveal delay={0.1} className="max-w-sm">
            <p className="text-ink-soft">{curiosity?.body}</p>
            <Link href="/experiences" className="link-underline mt-3 inline-block font-extrabold text-maroon">
              Or browse everything →
            </Link>
          </Reveal>
        </div>

        <ul className="mt-14 grid auto-rows-[15rem] grid-cols-1 gap-4 sm:grid-cols-2 md:auto-rows-[13.5rem] md:grid-cols-12">
          {tiles.map((m, i) => (
            <li key={m.id} className={`${TILE_LAYOUT[i % TILE_LAYOUT.length]} sm:col-span-1`}>
              <Reveal delay={i * 0.05} className="h-full">
                <Link
                  href={`/experiences?mood=${m.slug}`}
                  className="group relative flex h-full flex-col justify-end overflow-hidden rounded-[2rem] p-6 text-cream"
                >
                  <div className="absolute inset-0 transition-transform duration-[1.1s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110 group-focus-visible:scale-110">
                    <Img media={m.image} sizes="(min-width: 768px) 33vw, 100vw" size="card" quietPlaceholder />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/20 to-transparent" aria-hidden />
                  <div
                    aria-hidden
                    className={`absolute inset-x-0 bottom-0 h-0 transition-[height] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:h-full group-focus-visible:h-full ${ACCENT[m.accent ?? 'marigold']} opacity-90 mix-blend-multiply`}
                  />
                  <div className="relative">
                    <h3 className="font-display text-3xl font-bold leading-none transition-transform duration-500 group-hover:-translate-y-1 md:text-[2.1rem]">
                      {m.tileTitle}
                    </h3>
                    {m.blurb && <p className="mt-2 max-w-xs text-sm text-cream/85">{m.blurb}</p>}
                  </div>
                  <span
                    aria-hidden
                    className="absolute right-5 top-5 flex h-11 w-11 -rotate-45 items-center justify-center rounded-full bg-cream text-lg font-bold text-ink transition-transform duration-500 group-hover:rotate-0"
                  >
                    →
                  </span>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

// ── Chapter 04 ─────────────────────────────────────────────
const VARIANTS: CardVariant[] = ['tall', 'square', 'wide', 'tall', 'square', 'wide']

export function FeaturedSection({ featured, cards }: { featured: Home['featured']; cards: ExperienceCardData[] }) {
  if (!cards.length) return null
  return (
    <section className="overflow-hidden py-24 md:py-32">
      <div className="container-x">
        <div className="mb-12 grid gap-6 md:grid-cols-12 md:items-end">
          <Reveal className="md:col-span-8">
            <p className="kicker text-coral">Featured experiences</p>
            <h2 className="display-lg mt-5 text-maroon">
              <Highlight text={featured?.headline || 'Experiences that *stay* with you.'} />
            </h2>
          </Reveal>
          <Reveal delay={0.1} className="md:col-span-4">
            <p className="text-ink-soft">{featured?.body}</p>
          </Reveal>
        </div>
        <HorizontalCarousel label="Featured experiences">
          {cards.map((c, i) => (
            <div key={c.id} className={i % 2 === 1 ? 'md:pt-14' : ''}>
              <ExperienceCard exp={c} variant={VARIANTS[i % VARIANTS.length]} index={i} />
            </div>
          ))}
        </HorizontalCarousel>
      </div>
    </section>
  )
}

// ── Chapter 05 ─────────────────────────────────────────────
export function DestinationsSection({ copy, destinations }: { copy: Home['destinations']; destinations: Destination[] }) {
  if (!destinations.length) return null
  return (
    <section className="bg-ink py-24 text-cream md:py-32">
      <div className="container-x">
        <Reveal>
          <p className="kicker text-marigold">Explore by destination</p>
          <h2 className="display-lg mt-5 max-w-4xl">
            <Highlight text={copy?.headline || 'Every place has a *personality*.'} />
          </h2>
          {copy?.body && <p className="mt-6 max-w-xl text-cream/70">{copy.body}</p>}
        </Reveal>
        <ul className="mt-14 flex flex-col gap-4 lg:h-[34rem] lg:flex-row">
          {destinations.map((d, i) => (
            <li
              key={d.id}
              className="group relative h-[22rem] overflow-hidden rounded-[2rem] transition-[flex-grow] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] lg:h-auto lg:flex-1 lg:hover:flex-[2.2] lg:focus-within:flex-[2.2]"
            >
              <Link href={`/destinations/${d.slug}`} className="absolute inset-0 flex flex-col justify-end p-7">
                <div className="absolute inset-0 transition-transform duration-[1.2s] group-hover:scale-105">
                  <Img media={rel(d.cardImage) ?? d.heroImage} sizes="(min-width: 1024px) 50vw, 100vw" size="card" />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/30 to-transparent" aria-hidden />
                <div className="relative">
                  <span className="font-sans text-xs font-extrabold tracking-[0.2em] text-marigold">0{i + 1}</span>
                  <h3 className="mt-2 font-display text-4xl font-bold md:text-5xl">{d.name}</h3>
                  {d.subtitle && <p className="mt-2 font-display text-xl italic text-blush">{d.subtitle}</p>}
                  <p className="mt-3 max-w-md text-sm text-cream/80 lg:max-h-0 lg:overflow-hidden lg:opacity-0 lg:transition-all lg:duration-700 lg:group-hover:max-h-40 lg:group-hover:opacity-100 lg:group-focus-within:max-h-40 lg:group-focus-within:opacity-100">
                    {d.intro}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-2 text-sm font-extrabold text-marigold">
                    Explore {d.shortName || d.name} <span aria-hidden>→</span>
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

// ── Chapter 07 ─────────────────────────────────────────────
export function PrivateSection({ data }: { data: Home['private'] }) {
  return (
    <section className="relative overflow-hidden bg-blush py-24 md:py-32">
      <div aria-hidden className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-coral/30 blur-2xl" />
      <div className="container-x relative grid items-center gap-12 lg:grid-cols-12">
        <Reveal className="relative order-2 aspect-[5/4] overflow-hidden rounded-[0.75rem_3rem_3rem_3rem] lg:order-1 lg:col-span-6">
          <Img media={data?.image} sizes="(min-width: 1024px) 45vw, 100vw" size="card" />
        </Reveal>
        <div className="order-1 lg:order-2 lg:col-span-6">
          <Reveal>
            <p className="kicker text-maroon">Make it yours</p>
            <h2 className="display-lg mt-5 text-maroon">
              <Highlight text={data?.headline || "Bring your people. We'll bring the *experience*."} />
            </h2>
            <p className="mt-6 max-w-lg text-lg text-ink-soft">{data?.body}</p>
          </Reveal>
          {(data?.audiences?.length ?? 0) > 0 && (
            <Reveal delay={0.1}>
              <ul className="mt-8 flex flex-wrap gap-2">
                {data!.audiences!.map((a, i) => (
                  <li key={a.id ?? i} className="chip bg-cream px-4 py-2 text-sm text-maroon">
                    {a.item}
                  </li>
                ))}
              </ul>
            </Reveal>
          )}
          <Reveal delay={0.15}>
            <Link href={data?.cta?.href || '/experiences#private'} className="btn btn-maroon mt-10">
              {data?.cta?.label || 'Explore Private Experiences'} <span aria-hidden>→</span>
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

// ── Chapter 08 ─────────────────────────────────────────────
export function ClosingSection({ data }: { data: Home['closing'] }) {
  return (
    <section className="grain relative overflow-hidden bg-maroon py-28 text-center text-cream md:py-40">
      <div aria-hidden className="absolute left-[8%] top-16 h-24 w-24 rounded-full border-[6px] border-turquoise/70" />
      <div aria-hidden className="absolute bottom-16 right-[10%] h-14 w-14 rotate-12 rounded-xl bg-coral" />
      <div className="container-x relative">
        <Reveal>
          <h2 className="display-xl mx-auto max-w-5xl">
            <Highlight text={data?.headline || 'Go somewhere. *Feel* everything.'} className="text-marigold" />
          </h2>
          <p className="mt-8 font-display text-2xl italic text-blush md:text-3xl">{data?.body || 'Your next story is waiting.'}</p>
          <Link href={data?.cta?.href || '/experiences'} className="btn btn-primary mt-12 text-base">
            {data?.cta?.label || 'Explore All Experiences'} <span aria-hidden>→</span>
          </Link>
          <p className="mt-16 text-xs font-extrabold uppercase tracking-[0.3em] text-cream/50">
            JIGNASA EXPERIA · Beyond Destinations. Into Experiences.
          </p>
        </Reveal>
      </div>
    </section>
  )
}
