import type { Metadata } from 'next'
import React from 'react'
import { Hero } from '@/components/home/Hero'
import {
  ClosingSection,
  CuriositySection,
  DestinationsSection,
  FeaturedSection,
  HelloSection,
  PhotoRibbon,
  PrivateSection,
} from '@/components/home/Sections'
import { WayScroller } from '@/components/home/WayScroller'
import { ScrollMarquee } from '@/components/site/ScrollMarquee'
import { toCard } from '@/lib/cards'
import { rel, rels } from '@/lib/format'
import { getDestinations, getExperiences, getHome, getMoods, getSettings } from '@/lib/payload'
import type { Experience, Media } from '@/payload-types'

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

  // A moving ribbon of photographs drawn from the moods and destinations already in the CMS.
  const seen = new Set<number>()
  const ribbon = [...moods.map((m) => rel<Media>(m.image)), ...destinations.map((d) => rel<Media>(d.cardImage) ?? rel<Media>(d.heroImage))]
    .filter((m): m is Media => Boolean(m) && !seen.has(m!.id) && Boolean(seen.add(m!.id)))

  const order = home.sections?.length ? home.sections.filter((s) => s.visible).map((s) => s.section) : DEFAULT_ORDER

  const render: Record<string, React.ReactNode> = {
    hero: <Hero hero={home.hero} />,
    intro: <HelloSection intro={home.intro} />,
    curiosity: (
      <>
        <CuriositySection curiosity={home.curiosity} moods={moods} />
        <PhotoRibbon images={ribbon} />
      </>
    ),
    featured: (
      <>
        <FeaturedSection featured={home.featured} cards={featuredCards} />
        <ScrollMarquee words={['Craft', 'Rhythm', 'Heritage', 'Taste', 'Stories', 'People']} />
      </>
    ),
    destinations: <DestinationsSection copy={home.destinations} destinations={destinations} />,
    way: (
      <WayScroller
        steps={settings.experiaWay ?? []}
        headline={home.way?.headline || 'Less watching. More *experiencing*.'}
        body={home.way?.body}
        image={rel<Media>(home.private?.image) ?? rel<Media>(home.hero?.image)}
      />
    ),
    private: <PrivateSection data={home.private} />,
    closing: <ClosingSection data={home.closing} image={rel<Media>(home.hero?.image)} />,
  }

  return <>{order.map((key) => <React.Fragment key={key}>{render[key]}</React.Fragment>)}</>
}
