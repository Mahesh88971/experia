import type { Metadata } from 'next'
import React from 'react'
import { Hero } from '@/components/home/Hero'
import {
  ClosingSection,
  CuriositySection,
  DestinationsSection,
  FeaturedSection,
  HelloSection,
  Highlight,
  PrivateSection,
} from '@/components/home/Sections'
import { Reveal } from '@/components/site/Reveal'
import { WaySequence } from '@/components/site/WaySequence'
import { toCard } from '@/lib/cards'
import { rels } from '@/lib/format'
import { getDestinations, getExperiences, getHome, getMoods, getSettings } from '@/lib/payload'
import type { Experience } from '@/payload-types'

export async function generateMetadata(): Promise<Metadata> {
  const home = await getHome()
  return {
    title: { absolute: home.seo?.title || 'JIGNASA EXPERIA — Beyond Destinations. Into Experiences.' },
    description: home.seo?.description || undefined,
    alternates: { canonical: '/' },
  }
}

const DEFAULT_ORDER = ['hero', 'intro', 'curiosity', 'featured', 'destinations', 'way', 'private', 'closing']

export default async function HomePage() {
  const [home, experiences, destinations, moods, settings] = await Promise.all([
    getHome(),
    getExperiences(),
    getDestinations(),
    getMoods(),
    getSettings(),
  ])

  // Hand-picked list first (only published ones survive the query), else the “featured” flag.
  const publishedIds = new Set(experiences.map((e) => e.id))
  const picked = rels<Experience>(home.featured?.experiences).filter((e) => publishedIds.has(e.id))
  const featuredList = (picked.length ? picked : experiences.filter((e) => e.featured)).slice(0, 6)
  const featuredCards = (featuredList.length ? featuredList : experiences.slice(0, 6)).map((e) =>
    toCard(experiences.find((x) => x.id === e.id) ?? e),
  )

  const order = home.sections?.length ? home.sections.filter((s) => s.visible).map((s) => s.section) : DEFAULT_ORDER

  const render: Record<string, React.ReactNode> = {
    hero: <Hero hero={home.hero} />,
    intro: <HelloSection intro={home.intro} />,
    curiosity: <CuriositySection curiosity={home.curiosity} moods={moods} />,
    featured: <FeaturedSection featured={home.featured} cards={featuredCards} />,
    destinations: <DestinationsSection copy={home.destinations} destinations={destinations} />,
    way: (
      <section className="relative overflow-hidden bg-turquoise-deep py-24 md:py-32">
        <div className="container-x">
          <Reveal className="mx-auto max-w-3xl text-center text-cream">
            <p className="kicker justify-center text-marigold">The Experia Way</p>
            <h2 className="display-lg mt-5">
              <Highlight text={home.way?.headline || 'Less watching. More *experiencing*.'} />
            </h2>
            {home.way?.body && <p className="mt-6 text-lg text-cream/80">{home.way.body}</p>}
          </Reveal>
          <div className="mt-16">
            <WaySequence steps={settings.experiaWay ?? []} />
          </div>
        </div>
      </section>
    ),
    private: <PrivateSection data={home.private} />,
    closing: <ClosingSection data={home.closing} />,
  }

  return <>{order.map((key) => <React.Fragment key={key}>{render[key]}</React.Fragment>)}</>
}
