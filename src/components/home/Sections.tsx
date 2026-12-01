import Link from 'next/link'
import React from 'react'
import type { Destination, Home, Media, Mood } from '@/payload-types'
import type { ExperienceCardData } from '@/lib/cards'
import { rel } from '@/lib/format'
import { ExperienceCard, type CardVariant } from '../site/ExperienceCard'
import { HorizontalCarousel } from '../site/HorizontalCarousel'
import { Icon } from '../site/Icon'
import { Img } from '../site/Img'
import { Magnetic } from '../site/Magnetic'
import { ParallaxImage } from '../site/ParallaxImage'
import { Reveal } from '../site/Reveal'
import { RevealText } from '../site/RevealText'

/** Renders *asterisk* words as serif-italic accents (static, for small headings). */
export function Highlight({ text, className = 'text-coral' }: { text: string; className?: string }) {
  const parts = text.split(/\*(.+?)\*/g)
  return (
    <>
      {parts.map((p, i) =>
        i % 2 === 1 ? (
          <span key={i} className={`serif-accent ${className}`}>
            {p}
          </span>
        ) : (
          <React.Fragment key={i}>{p}</React.Fragment>
        ),
      )}
    </>
  )
}

/** Section label: chapter number + name, separated by a fine rule. */
export function Chapter({ n, label, tone = 'dark' }: { n?: string; label: string; tone?: 'dark' | 'light' }) {
  return (
    <div className={`flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.22em] ${tone === 'light' ? 'text-cream/70' : 'text-ink-soft'}`}>
      {n && <span className="font-serif text-base normal-case tracking-normal italic text-coral">{n}</span>}
      <span>{label}</span>
      <span className="h-px w-12 bg-current opacity-40" aria-hidden />
    </div>
  )
}

// ── Chapter 02 ─────────────────────────────────────────────
export function HelloSection({ intro }: { intro: Home['intro'] }) {
  return (
    <section id="hello" className="relative overflow-hidden py-24 md:py-40">
      <div className="container-x grid items-center gap-16 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <Chapter n="02" label={intro?.kicker || 'Hello, Experia'} />
          <RevealText
            className="display-lg mt-8 text-maroon"
            text={intro?.headline || "There's a story behind every place. We take you *inside* it."}
          />
          <Reveal delay={0.15}>
            <p className="mt-10 max-w-lg text-lg leading-relaxed text-ink-soft">{intro?.body}</p>
            {intro?.pullQuote && (
              <figure className="mt-12 max-w-lg border-t border-ink/15 pt-6">
                <blockquote className="font-serif text-[1.9rem] italic leading-tight text-ink">“{intro.pullQuote}”</blockquote>
              </figure>
            )}
          </Reveal>
        </div>
        <div className="relative h-[34rem] sm:h-[42rem] lg:col-span-6">
          {/* Two temple arches — a tall one and a smaller one stepping in front of it */}
          <ParallaxImage media={intro?.image} className="arch absolute right-0 top-0 h-[84%] w-[64%]" sizes="(min-width: 1024px) 32vw, 64vw" />
          <ParallaxImage
            media={intro?.secondaryImage}
            className="arch absolute bottom-0 left-0 h-[58%] w-[42%] outline outline-[10px] outline-cream"
            sizes="(min-width: 1024px) 21vw, 42vw"
            strength={6}
          />
          <p className="absolute bottom-2 right-0 w-[52%] text-right font-serif text-sm italic text-ink-soft">{rel<Media>(intro?.image)?.caption}</p>
        </div>
      </div>
    </section>
  )
}

// ── Chapter 03 ─────────────────────────────────────────────
// Bento of six on a 12-column grid: [5×2 | 7] / [3 | 4] / [7 | 5]
const TILE_LAYOUT = ['md:col-span-5 md:row-span-2', 'md:col-span-7', 'md:col-span-3', 'md:col-span-4', 'md:col-span-7', 'md:col-span-5']

export function CuriositySection({ curiosity, moods }: { curiosity: Home['curiosity']; moods: Mood[] }) {
  const tiles = moods.filter((m) => m.showOnHome)
  if (!tiles.length) return null
  return (
    <section className="bg-cream-deep/70 py-24 md:py-36">
      <div className="container-x">
        <div className="grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-8">
            <Chapter n="03" label="Follow your curiosity" />
            <RevealText className="display-lg mt-8 text-ink" text={curiosity?.headline || 'What are you in the *mood* for?'} />
          </div>
          <Reveal delay={0.1} className="md:col-span-4">
            <p className="text-ink-soft">{curiosity?.body}</p>
            <Link href="/experiences" className="link-underline mt-4 inline-flex items-center gap-2 font-semibold text-maroon">
              Or browse everything <Icon name="arrow" />
            </Link>
          </Reveal>
        </div>

        <ul className="mt-16 grid auto-rows-[16rem] grid-cols-1 gap-3 sm:grid-cols-2 md:auto-rows-[14.5rem] md:grid-cols-12">
          {tiles.map((m, i) => (
            <li key={m.id} className={`${TILE_LAYOUT[i % TILE_LAYOUT.length]} sm:col-span-1`}>
              <Reveal delay={i * 0.06} className="h-full">
                <Link
                  href={`/experiences?mood=${m.slug}`}
                  data-cursor="Explore"
                  className="group relative flex h-full flex-col justify-end overflow-hidden rounded-2xl p-6 text-cream"
                >
                  <div className="absolute inset-0 transition-transform duration-[1.4s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.08] group-focus-visible:scale-[1.08]">
                    <Img media={m.image} sizes="(min-width: 768px) 40vw, 100vw" size="card" />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/25 to-transparent transition-opacity duration-700 group-hover:opacity-90" aria-hidden />
                  <div className="relative flex items-end justify-between gap-4">
                    <div>
                      <span className="font-serif text-lg italic text-marigold">0{i + 1}</span>
                      <h3 className="mt-1 font-display text-3xl font-semibold leading-none md:text-[2.2rem]">{m.tileTitle}</h3>
                      {m.blurb && (
                        <p className="mt-0 max-h-0 max-w-xs overflow-hidden text-sm text-cream/85 opacity-0 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:mt-2 group-hover:max-h-16 group-hover:opacity-100 group-focus-visible:mt-2 group-focus-visible:max-h-16 group-focus-visible:opacity-100">
                          {m.blurb}
                        </p>
                      )}
                    </div>
                    <span aria-hidden className="glass flex h-12 w-12 shrink-0 items-center justify-center rounded-full transition-[transform,background-color,background-position,color] duration-500 group-hover:-rotate-45 group-hover:bg-marigold/85 group-hover:text-ink">
                      <Icon name="arrow" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

// ── Photo ribbon ───────────────────────────────────────────
export function PhotoRibbon({ images }: { images: Media[] }) {
  if (images.length < 3) return null
  const row = [...images, ...images]
  return (
    <section aria-label="Moments of culture" className="overflow-hidden bg-cream py-6">
      <ul className="flex w-max animate-marquee-slow gap-4 motion-reduce:animate-none hover:[animation-play-state:paused]">
        {row.map((m, i) => (
          <li key={i} aria-hidden={i >= images.length} className={`relative h-56 shrink-0 overflow-hidden md:h-72 ${i % 3 === 0 ? 'arch-sm w-48 md:w-60' : i % 3 === 1 ? 'w-72 rounded-2xl md:w-96' : 'w-56 rounded-2xl md:w-72'}`}>
            <Img media={m} sizes="24rem" size="card" />
          </li>
        ))}
      </ul>
    </section>
  )
}

// ── Chapter 04 ─────────────────────────────────────────────
const VARIANTS: CardVariant[] = ['tall', 'square', 'wide', 'tall', 'square', 'wide']

export function FeaturedSection({ featured, cards }: { featured: Home['featured']; cards: ExperienceCardData[] }) {
  if (!cards.length) return null
  return (
    <section className="overflow-hidden py-24 md:py-36">
      <div className="container-x">
        <div className="mb-14 grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-8">
            <Chapter n="04" label="Featured experiences" />
            <RevealText className="display-lg mt-8 text-maroon" text={featured?.headline || 'Experiences that *stay* with you.'} />
          </div>
          <Reveal delay={0.1} className="md:col-span-4">
            <p className="text-ink-soft">{featured?.body}</p>
          </Reveal>
        </div>
        <HorizontalCarousel label="Featured experiences">
          {cards.map((c, i) => (
            <div key={c.id} className={i % 2 === 1 ? 'md:pt-16' : ''}>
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
    <section className="relative bg-ink py-24 text-cream md:py-36">
      <div className="container-x">
        <div className="grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-8">
            <Chapter n="05" label="Explore by destination" tone="light" />
            <RevealText className="display-lg mt-8" accentClassName="text-marigold" text={copy?.headline || 'Every place has a *personality*.'} />
          </div>
          {copy?.body && (
            <Reveal delay={0.1} className="md:col-span-4">
              <p className="text-cream/70">{copy.body}</p>
            </Reveal>
          )}
        </div>
        <ul className="mt-16 flex flex-col gap-3 lg:h-[38rem] lg:flex-row">
          {destinations.map((d, i) => (
            <li
              key={d.id}
              className="group relative h-[24rem] overflow-hidden rounded-2xl transition-[flex-grow] duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] lg:h-auto lg:flex-1 lg:hover:flex-[2.4] lg:focus-within:flex-[2.4]"
            >
              <Link href={`/destinations/${d.slug}`} data-cursor="Visit" className="absolute inset-0 flex flex-col justify-end p-7 md:p-9">
                <div className="absolute inset-0 transition-transform duration-[1.4s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105">
                  <Img media={rel(d.cardImage) ?? d.heroImage} sizes="(min-width: 1024px) 55vw, 100vw" size="hero" />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/35 to-transparent" aria-hidden />
                <div className="relative">
                  <span className="font-serif text-xl italic text-marigold">0{i + 1}</span>
                  <h3 className="mt-2 font-display text-4xl font-semibold md:text-5xl">{d.name}</h3>
                  {d.subtitle && <p className="mt-2 font-serif text-xl italic text-blush">{d.subtitle}</p>}
                  <p className="mt-3 max-w-md text-sm text-cream/80 lg:max-h-0 lg:overflow-hidden lg:opacity-0 lg:transition-all lg:duration-700 lg:group-hover:max-h-40 lg:group-hover:opacity-100 lg:group-focus-within:max-h-40 lg:group-focus-within:opacity-100">
                    {d.intro}
                  </p>
                  <span className="glass mt-5 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold">
                    Explore {d.shortName || d.name} <Icon name="arrow" />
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
    <section className="relative overflow-hidden bg-blush/70 py-24 md:py-36">
      <div className="container-x grid items-center gap-14 lg:grid-cols-12">
        <ParallaxImage media={data?.image} className="arch order-2 aspect-[4/5] lg:order-1 lg:col-span-5" sizes="(min-width: 1024px) 40vw, 100vw" />
        <div className="order-1 lg:order-2 lg:col-span-6 lg:col-start-7">
          <Chapter n="07" label="Make it yours" />
          <RevealText className="display-lg mt-8 text-maroon" text={data?.headline || "Bring your people. We'll bring the *experience*."} />
          <Reveal delay={0.1}>
            <p className="mt-8 max-w-lg text-lg text-ink-soft">{data?.body}</p>
          </Reveal>
          {(data?.audiences?.length ?? 0) > 0 && (
            <ul className="mt-10 border-t border-ink/15">
              {data!.audiences!.map((a, i) => (
                <li key={a.id ?? i}>
                  <Reveal delay={0.05 * i} className="flex items-center justify-between border-b border-ink/15 py-4">
                    <span className="font-display text-xl font-semibold text-ink">{a.item}</span>
                    <span className="font-serif text-lg italic text-coral">0{i + 1}</span>
                  </Reveal>
                </li>
              ))}
            </ul>
          )}
          <Reveal delay={0.15}>
            <Link href={data?.cta?.href || '/experiences#private'} className="btn btn-maroon mt-10">
              {data?.cta?.label || 'Explore Private Experiences'} <Icon name="arrow" className="arrow h-4 w-4" />
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

// ── Chapter 08 ─────────────────────────────────────────────
export function ClosingSection({ data, image }: { data: Home['closing']; image?: Media | null }) {
  return (
    <section className="grain relative isolate overflow-hidden bg-maroon py-32 text-center text-cream md:py-48">
      {image && (
        <div className="absolute inset-0 -z-10 opacity-25 mix-blend-luminosity">
          <Img media={image} sizes="100vw" size="hero" />
        </div>
      )}
      <div className="container-x relative z-[2]">
        <RevealText
          className="display-xl mx-auto max-w-5xl"
          accentClassName="text-marigold"
          text={data?.headline || 'Go somewhere. *Feel* everything.'}
        />
        <Reveal delay={0.3}>
          <p className="mt-8 font-serif text-2xl italic text-blush md:text-3xl">{data?.body || 'Your next story is waiting.'}</p>
          <Magnetic className="mt-12">
            <Link href={data?.cta?.href || '/experiences'} className="btn btn-primary !min-h-14 !px-8 text-base">
              {data?.cta?.label || 'Explore All Experiences'} <Icon name="arrow" className="arrow h-4 w-4" />
            </Link>
          </Magnetic>
          <p className="mt-20 text-[0.7rem] font-semibold uppercase tracking-[0.32em] text-cream/50">
            JIGNASA EXPERIA · Beyond Destinations. Into Experiences.
          </p>
        </Reveal>
      </div>
    </section>
  )
}
