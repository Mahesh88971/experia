import type { Metadata } from 'next'
import React from 'react'
import { CatalogExplorer } from '@/components/experiences/CatalogExplorer'
import { EnquiryForm } from '@/components/experiences/EnquiryForm'
import { Img } from '@/components/site/Img'
import { Reveal } from '@/components/site/Reveal'
import Link from 'next/link'
import { toCard } from '@/lib/cards'
import { rel } from '@/lib/format'
import type { Media } from '@/payload-types'
import { getCategories, getDestinations, getExperiences, getMoods, getPageCopy } from '@/lib/payload'
import { HeroWords, RevealText } from '@/components/site/RevealText'

export async function generateMetadata(): Promise<Metadata> {
  const copy = await getPageCopy()
  return {
    title: copy.experiences?.seo?.title || 'Experiences',
    description:
      copy.experiences?.seo?.description ||
      'Hands-on craft workshops, heritage trails and cultural encounters across Andhra Pradesh. Find your next story.',
    alternates: { canonical: '/experiences' },
  }
}

const COLLAGE = [
  'arch left-[31%] top-0 h-[74%] w-[38%]',
  'rounded-2xl left-0 top-[36%] h-[56%] w-[29%]',
  'rounded-2xl right-0 top-[16%] h-[56%] w-[29%]',
]

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export default async function ExperiencesPage({ searchParams }: Props) {
  const [sp, experiences, destinations, categories, moods, copy] = await Promise.all([
    searchParams,
    getExperiences(),
    getDestinations(),
    getCategories(),
    getMoods(),
    getPageCopy(),
  ])
  const initial = Object.fromEntries(Object.entries(sp).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v])) as Record<string, string>
  const page = copy.experiences
  // Up to three experiences, featured first, for the header collage.
  const collage = [...experiences]
    .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)))
    .slice(0, 3)
    .map((e) => ({ slug: e.slug, title: e.title, image: rel<Media>(e.cardImage) ?? rel<Media>(e.heroImage) }))

  return (
    <>
      <header className="grain relative overflow-hidden bg-maroon pb-24 pt-14 text-cream md:pb-32 md:pt-20">
        <div className="container-x relative z-[2] grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="kicker anim-fade text-marigold">Experiences</p>
            <h1 className="display-xl mt-6">
              <HeroWords text={page?.headline || 'Find your next *story*.'} accentClassName="text-marigold" />
            </h1>
            <p className="anim-rise mt-8 max-w-xl text-lg text-cream/80" style={{ animationDelay: '0.5s' }}>
              {page?.body ||
                'From hands-on creative encounters to heritage discoveries, find something that sparks your curiosity.'}
            </p>
            <p className="anim-rise mt-8 font-serif text-xl italic text-blush" style={{ animationDelay: '0.65s' }}>
              {experiences.length} {experiences.length === 1 ? 'experience' : 'experiences'} across {destinations.length}{' '}
              {destinations.length === 1 ? 'destination' : 'destinations'} — and more being curated.
            </p>
          </div>

          {/* Collage of the experiences themselves */}
          {collage.length > 0 && (
            <div className="relative h-[24rem] sm:h-[30rem] lg:col-span-6 lg:h-[32rem]">
              {collage.map((c, i) => (
                <Link
                  key={c.slug}
                  href={`/experiences/${c.slug}`}
                  data-cursor="View"
                  className={`group anim-clipup absolute overflow-hidden shadow-[0_40px_80px_-40px_rgba(0,0,0,0.7)] ${COLLAGE[i]}`}
                  style={{ animationDelay: `${0.25 + i * 0.18}s` }}
                >
                  <span className="absolute inset-0 transition-transform duration-[1.4s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105">
                    <Img media={c.image} priority={i === 0} sizes="(min-width: 1024px) 26vw, 50vw" size="card" />
                  </span>
                  <span className="absolute inset-0 bg-gradient-to-t from-ink/75 via-transparent to-transparent" aria-hidden />
                  <span className="glass absolute inset-x-3 bottom-3 rounded-xl px-4 py-3 font-display text-base font-semibold leading-tight md:text-lg">{c.title}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </header>

      <section className="container-x -mt-8 pb-28">
        <div className="relative rounded-2xl bg-cream px-0 pt-10 md:pt-12">
          <CatalogExplorer
            cards={experiences.map(toCard)}
            destinations={destinations.map((d) => ({ value: d.slug, label: d.name }))}
            categories={categories.map((c) => ({ value: c.slug, label: c.name }))}
            moods={moods.map((m) => ({ slug: m.slug, prompt: m.prompt, title: m.tileTitle, accent: m.accent }))}
            initial={initial}
            moodHeadline={page?.moodHeadline}
          />
        </div>
      </section>

      {/* Private & customised experiences */}
      <section id="private" className="scroll-mt-24 bg-blush py-24 md:py-32">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Reveal>
              <p className="kicker text-maroon">Private experiences</p>
              <RevealText className="display-lg mt-5 text-maroon" text={page?.privateHeadline || 'Make it *yours*.'} accentClassName="text-coral" />
              <p className="mt-6 text-lg text-ink-soft">{page?.privateBody}</p>
            </Reveal>
            <ul className="mt-10 space-y-3">
              {(page?.privateAudiences ?? []).map((a, i) => (
                <li key={a.id ?? i}>
                  <Reveal delay={i * 0.05} className="flex gap-4 rounded-3xl bg-cream/80 p-5">
                    <span className="font-display text-2xl font-bold text-coral">{String(i + 1).padStart(2, '0')}</span>
                    <span>
                      <span className="block font-display text-xl font-bold text-ink">{a.title}</span>
                      {a.text && <span className="mt-1 block text-sm text-ink-soft">{a.text}</span>}
                    </span>
                  </Reveal>
                </li>
              ))}
            </ul>
            {page?.privateImage && (
              <div className="relative mt-10 hidden aspect-[4/3] overflow-hidden arch lg:block">
                <Img media={page.privateImage} sizes="35vw" size="card" />
              </div>
            )}
          </div>
          <div className="lg:col-span-7">
            <Reveal>
              <h3 className="mb-6 font-display text-3xl font-bold text-ink">Tell us what you have in mind</h3>
              <EnquiryForm destinations={destinations.map((d) => d.name)} />
              {page?.enquiryNote && <p className="mt-5 text-sm text-ink-soft">{page.enquiryNote}</p>}
            </Reveal>
          </div>
        </div>
      </section>
    </>
  )
}
