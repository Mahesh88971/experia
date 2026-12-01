import type { Metadata } from 'next'
import React from 'react'
import { CatalogExplorer } from '@/components/experiences/CatalogExplorer'
import { EnquiryForm } from '@/components/experiences/EnquiryForm'
import { Highlight } from '@/components/home/Sections'
import { Img } from '@/components/site/Img'
import { Reveal } from '@/components/site/Reveal'
import { toCard } from '@/lib/cards'
import { getCategories, getDestinations, getExperiences, getMoods, getPageCopy } from '@/lib/payload'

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

  return (
    <>
      <header className="relative overflow-hidden bg-maroon pb-20 pt-16 text-cream md:pb-28 md:pt-24">
        <div aria-hidden className="absolute -right-20 top-10 h-72 w-72 rounded-full border-[14px] border-coral/50" />
        <div aria-hidden className="absolute bottom-0 left-0 right-0 h-2 weave opacity-80" />
        <div className="container-x relative">
          <p className="kicker text-marigold">Experiences</p>
          <h1 className="display-xl mt-5 max-w-5xl">
            <Highlight text={page?.headline || 'Find your next *story*.'} className="text-marigold" />
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-cream/80">
            {page?.body ||
              'From hands-on creative encounters to heritage discoveries, find something that sparks your curiosity.'}
          </p>
        </div>
      </header>

      <section className="container-x -mt-8 pb-28">
        <div className="relative rounded-[2.5rem] bg-cream px-0 pt-10 md:pt-12">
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
              <h2 className="display-lg mt-5 text-maroon">
                <Highlight text={page?.privateHeadline || 'Make it *yours*.'} />
              </h2>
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
              <div className="relative mt-10 hidden aspect-[4/3] overflow-hidden rounded-[3rem_0.75rem_3rem_3rem] lg:block">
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
