import React from 'react'
import { toCard } from '@/lib/cards'
import { rel } from '@/lib/format'
import { getDestinations, getExperiences, getPageCopy } from '@/lib/payload'
import type { Media } from '@/payload-types'
import { DestinationExplorer, type DestinationView } from './DestinationExplorer'
import { HeroWords } from '../site/RevealText'

export async function DestinationsPage({ slug }: { slug?: string }) {
  const [destinations, experiences, copy] = await Promise.all([getDestinations(), getExperiences(), getPageCopy()])

  const views: DestinationView[] = destinations.map((d) => ({
    id: d.id,
    slug: d.slug,
    name: d.name,
    shortName: d.shortName,
    subtitle: d.subtitle,
    intro: d.intro,
    story: d.story,
    highlights: (d.highlights ?? []).map((h) => ({ title: h.title, text: h.text })),
    heroImage: rel<Media>(d.heroImage),
    cardImage: rel<Media>(d.cardImage),
    heroVideoUrl: d.heroVideoUrl,
    gettingHere: {
      airport: d.gettingHere?.airport,
      railway: d.gettingHere?.railway,
      localTransport: d.gettingHere?.localTransport,
      mapUrl: d.gettingHere?.mapUrl,
    },
  }))

  return (
    <div className="pb-8">
      <header className="container-x pb-14 pt-16 text-center md:pt-24">
        <p className="kicker justify-center text-coral">Destinations</p>
        <h1 className="display-xl mt-5 text-maroon">
          <HeroWords text={copy.destinations?.headline || 'Where to *next*?'} accentClassName="text-coral" />
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-lg text-ink-soft">
          {copy.destinations?.body || 'Three destinations. Countless stories to step into.'}
        </p>
      </header>
      <DestinationExplorer destinations={views} cards={experiences.map(toCard)} initialSlug={slug} />
    </div>
  )
}
