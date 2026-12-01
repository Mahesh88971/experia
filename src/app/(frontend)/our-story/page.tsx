import type { Metadata } from 'next'
import Link from 'next/link'
import React from 'react'
import { Highlight } from '@/components/home/Sections'
import { Gallery } from '@/components/experience/Gallery'
import { Img } from '@/components/site/Img'
import { Reveal } from '@/components/site/Reveal'
import { WaySequence } from '@/components/site/WaySequence'
import { isSafeHttpUrl, rel } from '@/lib/format'
import { getOurStory, getSettings, getStoryCollections } from '@/lib/payload'
import type { Media } from '@/payload-types'

export async function generateMetadata(): Promise<Metadata> {
  const s = await getOurStory()
  return {
    title: s.seo?.title || 'Our Story',
    description:
      s.seo?.description ||
      'Experia is the experiential cultural tourism initiative of JIGNASA Artverse — bringing visitors closer to the people, traditions and creativity of Andhra Pradesh.',
    alternates: { canonical: '/our-story' },
  }
}

const DEFAULT_ORDER = ['hero', 'believe', 'way', 'people', 'roots', 'company', 'collaborations', 'moments', 'closing']
const RELATIONSHIP: Record<string, string> = {
  client: 'Client',
  collaborator: 'Collaborator',
  host: 'Host institution',
  partner: 'Partner',
  supporter: 'Supporter',
}

export default async function OurStoryPage() {
  const [story, settings, c] = await Promise.all([getOurStory(), getSettings(), getStoryCollections()])
  const order = story.sections?.length ? story.sections.filter((s) => s.visible).map((s) => s.section) : DEFAULT_ORDER

  const sections: Record<string, React.ReactNode> = {
    hero: (
      <section className="relative overflow-hidden bg-maroon text-cream">
        <div className="container-x grid min-h-[80svh] items-center gap-12 py-20 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <p className="kicker text-marigold">{story.hero?.kicker || 'Our Story'}</p>
            <h1 className="display-xl mt-6">
              <Highlight text={story.hero?.headline || "There's more to a place than what you *see*."} className="text-marigold" />
            </h1>
            {story.hero?.tagline && <p className="mt-6 font-display text-3xl italic text-blush">{story.hero.tagline}</p>}
            <p className="mt-6 max-w-xl text-lg text-cream/80">{story.hero?.body}</p>
          </Reveal>
          <Reveal delay={0.15} className="relative aspect-[4/5] overflow-hidden rounded-[3rem_0.75rem_3rem_3rem] lg:col-span-5">
            <Img media={story.hero?.image} priority sizes="(min-width: 1024px) 40vw, 100vw" size="hero" />
          </Reveal>
        </div>
      </section>
    ),
    believe: (
      <section className="py-24 md:py-32">
        <div className="container-x">
          <Reveal className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="kicker text-coral">{story.believe?.kicker || 'What we believe'}</p>
              <h2 className="display-lg mt-5 text-maroon">
                <Highlight text={story.believe?.headline || "Don't just look around. Get *involved*."} />
              </h2>
            </div>
            <p className="self-end text-lg text-ink-soft lg:col-span-5 lg:col-start-8">{story.believe?.body}</p>
          </Reveal>
          {(story.believe?.examples?.length ?? 0) > 0 && (
            <ul className="mt-16 grid gap-6 md:grid-cols-3">
              {story.believe!.examples!.map((e, i) => (
                <li key={e.id ?? i} className={i === 1 ? 'md:mt-16' : ''}>
                  <Reveal delay={i * 0.08}>
                    <div className={`relative aspect-[4/5] overflow-hidden ${['rounded-[3rem_0.75rem_3rem_3rem]', 'rounded-[0.75rem_3rem_3rem_3rem]', 'rounded-[3rem_3rem_0.75rem_3rem]'][i % 3]}`}>
                      <Img media={e.image} sizes="(min-width: 768px) 30vw, 100vw" size="card" />
                    </div>
                    <h3 className="mt-5 font-display text-2xl font-bold text-ink">{e.title}</h3>
                    {e.text && <p className="mt-2 text-ink-soft">{e.text}</p>}
                  </Reveal>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    ),
    way: (
      <section className="bg-turquoise-deep py-24 md:py-32">
        <div className="container-x">
          <Reveal className="mx-auto max-w-3xl text-center text-cream">
            <p className="kicker justify-center text-marigold">{story.way?.kicker || 'The Experia Way'}</p>
            <h2 className="display-lg mt-5">{story.way?.headline || 'Five steps from curious to connected.'}</h2>
            {story.way?.body && <p className="mt-6 text-lg text-cream/80">{story.way.body}</p>}
          </Reveal>
          <div className="mt-16">
            <WaySequence steps={settings.experiaWay ?? []} />
          </div>
        </div>
      </section>
    ),
    people: (
      <section className="py-24 md:py-32">
        <div className="container-x">
          <Reveal>
            <p className="kicker text-coral">{story.people?.kicker || 'The people behind the experience'}</p>
            <h2 className="display-lg mt-5 max-w-4xl text-maroon">
              <Highlight text={story.people?.headline || 'Every great experience begins with *people*.'} />
            </h2>
            {story.people?.body && <p className="mt-6 max-w-2xl text-lg text-ink-soft">{story.people.body}</p>}
          </Reveal>
          {c.practitioners.length > 0 ? (
            <ul className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {c.practitioners.map((p, i) => (
                <li key={p.id}>
                  <Reveal delay={i * 0.06}>
                    <div className="relative aspect-[3/4] overflow-hidden rounded-[2rem]">
                      <Img media={p.portrait} sizes="(min-width: 1024px) 22vw, 50vw" size="card" />
                    </div>
                    <h3 className="mt-4 font-display text-2xl font-bold">{p.name}</h3>
                    <p className="text-sm font-bold text-turquoise-deep">{[p.practice, p.place].filter(Boolean).join(' · ')}</p>
                    {p.story && <p className="mt-2 text-ink-soft">{p.story}</p>}
                  </Reveal>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-10 max-w-xl rounded-3xl bg-cream-deep p-6 text-ink-soft">
              Portraits and stories of the artisans and performers we work with will appear here soon.
            </p>
          )}
        </div>
      </section>
    ),
    roots: (
      <section className="bg-ink py-24 text-cream md:py-32">
        <div className="container-x grid items-center gap-12 lg:grid-cols-12">
          <Reveal className="relative aspect-[5/4] overflow-hidden rounded-[0.75rem_3rem_3rem_3rem] lg:col-span-5">
            <Img media={story.roots?.image} sizes="(min-width: 1024px) 40vw, 100vw" size="card" />
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-6 lg:col-start-7">
            <p className="kicker text-marigold">{story.roots?.kicker || 'Our roots'}</p>
            <h2 className="display-md mt-5">{story.roots?.headline}</h2>
            <p className="mt-6 text-lg text-cream/80">{story.roots?.body}</p>
            {(story.roots?.pillars?.length ?? 0) > 0 && (
              <ul className="mt-8 flex flex-wrap gap-2">
                {story.roots!.pillars!.map((p, i) => (
                  <li key={p.id ?? i} className="chip bg-cream/10 px-4 py-2 text-cream">
                    {p.item}
                  </li>
                ))}
              </ul>
            )}
            {story.roots?.quote && (
              <blockquote className="mt-10 border-l-4 border-marigold pl-6 font-display text-3xl font-semibold leading-tight text-marigold">
                {story.roots.quote}
              </blockquote>
            )}
          </Reveal>
        </div>
      </section>
    ),
    company:
      c.engagements.length > 0 ? (
        <section className="py-24 md:py-32">
          <div className="container-x">
            <Reveal>
              <p className="kicker text-coral">{story.company?.kicker || 'The company we’ve kept'}</p>
              <h2 className="display-md mt-5 max-w-3xl text-maroon">{story.company?.headline}</h2>
              {story.company?.body && <p className="mt-5 max-w-2xl text-ink-soft">{story.company.body}</p>}
            </Reveal>
            <ul className="mt-12 grid gap-6 md:grid-cols-2">
              {c.engagements.map((e) => (
                <li key={e.id} className="overflow-hidden rounded-[2rem] bg-white ring-1 ring-ink/10">
                  <div className="relative aspect-[16/10]">
                    <Img media={e.photo} sizes="(min-width: 768px) 45vw, 100vw" size="card" />
                  </div>
                  <div className="p-6">
                    <p className="font-display text-2xl font-bold">{e.guestName}</p>
                    <p className="text-sm font-semibold text-ink-soft">{e.designation}</p>
                    <p className="mt-3 text-ink">
                      {e.eventName}
                      {(e.city || e.year) && <span className="text-ink-soft"> · {[e.city, e.year].filter(Boolean).join(', ')}</span>}
                    </p>
                    <p className="mt-2 text-sm font-bold text-turquoise-deep">JIGNASA’s role: {e.role}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null,
    collaborations:
      c.partners.length > 0 ? (
        <section className="bg-cream-deep/70 py-24">
          <div className="container-x">
            <Reveal className="text-center">
              <p className="kicker justify-center text-turquoise-deep">{story.collaborations?.kicker || 'Trusted collaborations'}</p>
              <h2 className="display-md mt-5 text-maroon">{story.collaborations?.headline || 'Chosen to Create. Trusted to Deliver.'}</h2>
            </Reveal>
            <ul className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {c.partners.map((p) => {
                const inner = (
                  <>
                    <div className="relative h-20 w-full">
                      <Img media={p.logo} sizes="200px" className="!object-contain" quietPlaceholder />
                    </div>
                    <p className="mt-3 text-sm font-bold">{p.name}</p>
                    <p className="text-xs font-bold uppercase tracking-wider text-coral">{RELATIONSHIP[p.relationship]}</p>
                    {p.caption && <p className="mt-1 text-xs text-ink-soft">{p.caption}</p>}
                  </>
                )
                return (
                  <li key={p.id} className="rounded-3xl bg-white p-6 text-center">
                    {isSafeHttpUrl(p.url) ? (
                      <a href={p.url} target="_blank" rel="noopener noreferrer">
                        {inner}
                      </a>
                    ) : (
                      inner
                    )}
                  </li>
                )
              })}
            </ul>
          </div>
        </section>
      ) : null,
    moments:
      c.moments.length > 0 || c.press.length > 0 ? (
        <section className="py-24 md:py-32">
          <div className="container-x">
            {c.moments.length > 0 && (
              <>
                <Reveal className="mb-10">
                  <p className="kicker text-coral">{story.moments?.kicker || 'Moments from our journey'}</p>
                  <h2 className="display-md mt-5 text-maroon">{story.moments?.headline}</h2>
                </Reveal>
                <Gallery
                  label="Moments from our journey"
                  items={c.moments
                    .map((m) => ({ image: rel<Media>(m.image), caption: [m.caption, m.year].filter(Boolean).join(' · ') }))
                    .filter((m): m is { image: Media; caption: string } => Boolean(m.image))}
                />
              </>
            )}
            {c.press.length > 0 && (
              <div className="mt-20">
                <h3 className="font-display text-3xl font-bold">{story.moments?.pressHeadline || 'In the news'}</h3>
                <ul className="mt-8 grid gap-6 md:grid-cols-3">
                  {c.press.map((p) => (
                    <li key={p.id} className="rounded-[2rem] bg-white p-5 ring-1 ring-ink/10">
                      <a
                        href={mediaHref(p.image)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="relative block aspect-[4/5] overflow-hidden rounded-2xl bg-cream-deep"
                        aria-label={`View clipping larger: ${p.headline}`}
                      >
                        <Img media={p.image} sizes="(min-width: 768px) 30vw, 100vw" size="card" className="!object-contain" />
                      </a>
                      <p className="mt-4 text-xs font-extrabold uppercase tracking-[0.16em] text-coral">
                        {p.publication}
                        {p.date && ` · ${new Date(p.date).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}`}
                      </p>
                      <p className="mt-1 font-display text-xl font-bold leading-tight">{p.headline}</p>
                      {isSafeHttpUrl(p.url) && (
                        <a href={p.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm font-bold text-maroon underline">
                          Read the source ↗
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      ) : null,
    closing: (
      <section className="grain relative overflow-hidden bg-maroon py-28 text-center text-cream md:py-36">
        <div className="container-x relative">
          <Reveal>
            <h2 className="display-lg mx-auto max-w-4xl">
              <Highlight text={story.closing?.headline || "And now, we'd love you to be part of the *story*."} className="text-marigold" />
            </h2>
            {story.closing?.body && <p className="mx-auto mt-6 max-w-2xl text-lg text-cream/80">{story.closing.body}</p>}
            <Link href={story.closing?.cta?.href || '/experiences'} className="btn btn-primary mt-10">
              {story.closing?.cta?.label || 'Explore Experiences'} <span aria-hidden>→</span>
            </Link>
          </Reveal>
        </div>
      </section>
    ),
  }

  return <>{order.map((k) => <React.Fragment key={k}>{sections[k]}</React.Fragment>)}</>
}

function mediaHref(m: unknown) {
  const media = rel(m as Media)
  return media?.url ?? '#'
}
