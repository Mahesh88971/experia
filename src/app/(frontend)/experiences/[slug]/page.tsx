import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import React from 'react'
import { BookingProvider, FinalBooking, MobileBookBar, PackageSelector, type PackageView } from '@/components/experience/Booking'
import { Gallery } from '@/components/experience/Gallery'
import { Img } from '@/components/site/Img'
import { Prose } from '@/components/site/Prose'
import { Reveal } from '@/components/site/Reveal'
import { VideoEmbed } from '@/components/site/VideoEmbed'
import {
  durationLabel,
  formatPrice,
  isSafeHttpUrl,
  mediaSrc,
  paragraphs,
  rel,
  rels,
  siteUrl,
  startingPrice,
  visiblePackages,
} from '@/lib/format'
import { getExperienceBySlug, getExperiences, getSettings } from '@/lib/payload'
import type { Category, Destination, Media } from '@/payload-types'
import { Icon } from '@/components/site/Icon'
import { HeroWords } from '@/components/site/RevealText'
import { ParallaxImage } from '@/components/site/ParallaxImage'

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  try {
    return (await getExperiences()).map((e) => ({ slug: e.slug }))
  } catch {
    return []
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const exp = await getExperienceBySlug(slug)
  if (!exp) return { title: 'Experience not found' }
  const image = mediaSrc(rel(exp.seo?.image) ?? rel(exp.heroImage), 'hero')
  const title = exp.seo?.title || `${exp.title} ${exp.subtitle ? `— ${exp.subtitle}` : ''}`.trim()
  const description = exp.seo?.description || exp.teaser
  return {
    title,
    description,
    alternates: { canonical: exp.seo?.canonical || `/experiences/${exp.slug}` },
    openGraph: { title, description, type: 'article', images: image ? [image] : undefined },
  }
}

const list = (rows?: { item: string }[] | null) => (rows ?? []).map((r) => r.item)

export default async function ExperiencePage({ params }: Props) {
  const { slug } = await params
  const [exp, settings] = await Promise.all([getExperienceBySlug(slug), getSettings()])
  if (!exp) notFound()

  const destination = rel<Destination>(exp.destination)
  const categories = rels<Category>(exp.categories)
  const from = startingPrice(exp)
  const log = exp.logistics ?? {}
  const packages: PackageView[] = visiblePackages(exp).map((p, i) => ({
    id: p.id ?? String(i),
    name: p.name,
    formatLabel: p.formatLabel,
    description: p.description,
    duration: p.duration,
    price: p.price,
    currency: p.currency ?? 'INR',
    groupMin: p.groupMin,
    groupMax: p.groupMax,
    ageRequirement: p.ageRequirement,
    inclusions: list(p.inclusions),
    exclusions: list(p.exclusions),
    addOns: list(p.addOns),
    notes: p.notes,
    status: p.status === 'paused' ? 'paused' : 'available',
    bookingUrl: isSafeHttpUrl(p.bookingUrl) ? p.bookingUrl : null,
  }))
  const gallery = (exp.gallery ?? [])
    .map((g) => ({ image: rel<Media>(g.image), caption: g.caption }))
    .filter((g): g is { image: Media; caption: string | null | undefined } => Boolean(g.image))
  const videos = (exp.videos ?? []).filter((v) => isSafeHttpUrl(v.url))
  const heroVideo = exp.heroVideoUrl && /\.(mp4|webm)(\?|$)/i.test(exp.heroVideoUrl) ? exp.heroVideoUrl : null
  const phone = settings.phones?.[0]?.number
  const contactHref = '/contact'

  const facts = [
    { label: 'Duration', value: durationLabel(exp) },
    { label: 'From', value: from ? `${formatPrice(from.amount, from.currency)} / person` : null },
    { label: 'Ages', value: log.minimumAge },
    { label: 'When', value: log.operatingDays },
  ].filter((f) => f.value)

  const knowItems = [
    { label: 'Meeting point', value: log.meetingPoint, link: isSafeHttpUrl(log.mapUrl) ? log.mapUrl : null },
    { label: 'Operating days', value: log.operatingDays },
    { label: 'Session times', value: log.sessionTimes },
    { label: 'Duration', value: log.duration || durationLabel(exp) },
    { label: 'Languages', value: log.languages },
    { label: 'Minimum age', value: log.minimumAge },
    { label: 'Pickup & drop-off', value: log.pickup },
    { label: 'Transport', value: log.transport },
    { label: 'Meals', value: log.meals },
    { label: 'Accessibility', value: log.accessibility },
    { label: 'Other days', value: log.customBookingNotes },
  ].filter((k) => k.value)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TouristTrip',
    name: exp.title,
    description: exp.teaser,
    url: `${siteUrl}/experiences/${exp.slug}`,
    image: mediaSrc(rel(exp.heroImage), 'hero') ? `${siteUrl}${mediaSrc(rel(exp.heroImage), 'hero')}` : undefined,
    touristType: categories.map((c) => c.name),
    itinerary: destination ? { '@type': 'Place', name: exp.locationLabel || destination.name } : undefined,
    provider: { '@type': 'Organization', name: settings.brandName || 'JIGNASA EXPERIA' },
    offers: packages.map((p) => ({
      '@type': 'Offer',
      name: p.name,
      price: p.price,
      priceCurrency: p.currency,
      url: `${siteUrl}/experiences/${exp.slug}`,
    })),
  }

  return (
    <BookingProvider packages={packages} paused={Boolean(exp.bookingsPaused)} pausedMessage={exp.bookingPausedMessage}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />

      {/* 1 · Hero */}
      <section className="relative isolate overflow-hidden bg-maroon text-cream">
        <div className="absolute inset-0 -z-10">
          {heroVideo ? (
            <video className="h-full w-full object-cover" src={heroVideo} autoPlay muted loop playsInline aria-hidden />
          ) : (
            <div className="anim-kenburns absolute inset-0"><Img media={exp.heroImage} priority sizes="100vw" size="hero" /></div>
          )}
          {/* Lighter scrim than before so the photo shows through the glass panels */}
          <div className="absolute inset-0 bg-gradient-to-r from-maroon-deep/85 via-maroon-deep/45 to-transparent" aria-hidden />
          <div className="absolute inset-0 bg-gradient-to-t from-maroon-deep/75 via-transparent to-maroon-deep/30" aria-hidden />
        </div>
        <div className="container-x flex min-h-[86svh] flex-col justify-end pb-14 pt-24">
          <nav aria-label="Breadcrumb" className="mb-auto text-sm font-semibold text-cream/70">
            <Link href="/experiences" className="link-underline">
              Experiences
            </Link>
            {destination && (
              <>
                {' / '}
                <Link href={`/destinations/${destination.slug}`} className="link-underline">
                  {destination.name}
                </Link>
              </>
            )}
          </nav>
          <div className="max-w-3xl">
            <div className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <span key={c.id} className="chip bg-marigold text-ink">
                  {c.name}
                </span>
              ))}
              {(exp.locationLabel || destination) && (
                <span className="glass chip"><Icon name="pin" /> {exp.locationLabel || destination?.name}</span>
              )}
            </div>
            <h1 className="display-xl mt-6"><HeroWords text={exp.title} /></h1>
            {exp.subtitle && <p className="mt-5 font-serif text-2xl italic text-blush md:text-3xl">{exp.subtitle}</p>}
            {exp.heroIntro && <p className="mt-6 max-w-2xl text-lg text-cream/85">{exp.heroIntro}</p>}
          </div>
          {facts.length > 0 && (
            <dl className="glass mt-10 grid max-w-4xl grid-cols-2 rounded-2xl md:flex">
              {facts.map((f, i) => (
                <div key={f.label} className={`px-5 py-4 md:flex-1 ${i > 0 ? 'md:border-l md:border-cream/15' : ''} ${i % 2 === 1 ? 'border-l border-cream/15 md:border-l' : ''} ${i > 1 ? 'border-t border-cream/15 md:border-t-0' : ''}`}>
                  <dt className="text-[0.7rem] font-extrabold uppercase tracking-[0.18em] text-marigold">{f.label}</dt>
                  <dd className="mt-1 font-semibold">{f.value}</dd>
                </div>
              ))}
            </dl>
          )}
          {packages.length > 0 && (
            <a href="#packages" className="btn btn-primary mt-8 self-start">
              Choose your experience <Icon name="arrow" className="arrow h-4 w-4 rotate-90" />
            </a>
          )}
        </div>
      </section>

      {/* 2 · The story */}
      {(exp.story || exp.overview) && (
        <section className="py-24 md:py-32">
          <div className="container-x grid gap-12 lg:grid-cols-12">
            <Reveal className="lg:col-span-4">
              <p className="kicker text-coral">The story</p>
              <h2 className="display-md mt-5 text-maroon">Why this one is special</h2>
            </Reveal>
            <Reveal delay={0.1} className="lg:col-span-7 lg:col-start-6">
              {paragraphs(exp.story || exp.overview).map((p, i) => (
                <p key={i} className={i === 0 ? 'font-display text-2xl font-medium leading-snug text-ink md:text-[1.9rem]' : 'mt-5 text-lg leading-relaxed text-ink-soft'}>
                  {p}
                </p>
              ))}
              {(exp.highlights?.length ?? 0) > 0 && (
                <ul className="mt-10 grid gap-3 sm:grid-cols-2">
                  {list(exp.highlights).map((h, i) => (
                    <li key={i} className="flex gap-3 rounded-2xl bg-cream-deep px-5 py-4 font-semibold">
                      <Icon name="spark" className="mt-0.5 h-4 w-4 shrink-0 text-coral" />
                      {h}
                    </li>
                  ))}
                </ul>
              )}
            </Reveal>
          </div>
        </section>
      )}

      {/* 3 · What you'll actually do */}
      {(exp.activities?.length ?? 0) > 0 && (
        <section className="bg-ink py-24 text-cream md:py-32">
          <div className="container-x">
            <Reveal>
              <p className="kicker text-marigold">What you’ll actually do</p>
              <h2 className="display-lg mt-5 max-w-3xl">Picture yourself here.</h2>
            </Reveal>
            <ol className="mt-16 space-y-20 md:space-y-28">
              {exp.activities!.map((a, i) => {
                const img = rel<Media>(a.image)
                const flip = i % 2 === 1
                return (
                  <li key={a.id ?? i} className="grid items-center gap-8 md:grid-cols-12 md:gap-14">
                    <div className={`md:col-span-7 ${flip ? 'md:order-2' : ''}`}>
                      <ParallaxImage media={img} className={`aspect-[4/3] ${flip ? 'rounded-2xl' : 'arch-sm'}`} sizes="(min-width: 768px) 55vw, 100vw" />
                      {img?.caption && <p className="mt-3 font-serif text-sm italic text-cream/55">{img.caption}</p>}
                    </div>
                    <Reveal delay={0.1} className={`md:col-span-5 ${flip ? 'md:order-1' : ''}`}>
                      <span className="font-serif text-6xl italic text-marigold">{String(i + 1).padStart(2, '0')}</span>
                      <h3 className="mt-2 font-display text-4xl font-bold leading-tight">{a.title}</h3>
                      <p className="mt-4 text-lg text-cream/80">{a.description}</p>
                      {a.packageNote && <p className="chip mt-5 bg-turquoise text-ink">{a.packageNote}</p>}
                      {a.videoUrl && (
                        <div className="mt-6">
                          <VideoEmbed url={a.videoUrl} title={a.title} />
                        </div>
                      )}
                    </Reveal>
                  </li>
                )
              })}
            </ol>
          </div>
        </section>
      )}

      {/* 4 · How it unfolds */}
      {(exp.journeyIntro || (exp.itinerary?.length ?? 0) > 0 || exp.culturalSignificance) && (
        <section className="py-24 md:py-32">
          <div className="container-x grid gap-12 lg:grid-cols-12">
            <Reveal className="lg:col-span-5">
              <p className="kicker text-turquoise-deep">How the experience unfolds</p>
              <h2 className="display-md mt-5 text-maroon">Your time, step by step</h2>
              <Prose text={exp.journeyIntro} className="mt-6 text-lg text-ink-soft" />
            </Reveal>
            <div className="lg:col-span-7">
              {(exp.itinerary?.length ?? 0) > 0 && (
                <details className="group rounded-2xl bg-white p-6 ring-1 ring-ink/10 open:ring-maroon/30 md:p-8">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-2xl font-bold text-ink [&::-webkit-details-marker]:hidden">
                    Detailed itinerary
                    <span aria-hidden className="flex h-10 w-10 items-center justify-center rounded-full bg-blush text-maroon transition-transform group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <ol className="relative mt-8 space-y-7 border-l-2 border-dashed border-maroon/25 pl-7">
                    {exp.itinerary!.map((s, i) => (
                      <li key={s.id ?? i} className="relative">
                        <span aria-hidden className="absolute -left-[2.15rem] top-1 h-4 w-4 rounded-full border-4 border-cream bg-coral" />
                        {s.time && <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-coral">{s.time}</p>}
                        <p className="font-display text-xl font-bold">{s.title}</p>
                        {s.description && <p className="mt-1 text-ink-soft">{s.description}</p>}
                      </li>
                    ))}
                  </ol>
                </details>
              )}
              {exp.culturalSignificance && (
                <div className="mt-6 rounded-2xl bg-blush p-7">
                  <p className="kicker text-maroon">Cultural significance</p>
                  <Prose text={exp.culturalSignificance} className="mt-4 text-ink" />
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* 5 · Choose your experience */}
      {packages.length > 0 && (
        <section id="packages" className="scroll-mt-24 bg-cream-deep/70 py-24 md:py-32">
          <div className="container-x">
            <Reveal className="mb-10">
              <p className="kicker text-coral">Choose your experience</p>
              <h2 className="display-md mt-5 text-maroon">{packages.length > 1 ? 'Pick the format that suits you' : 'What you get'}</h2>
            </Reveal>
            <PackageSelector />
          </div>
        </section>
      )}

      {/* 6 · Gallery */}
      {(gallery.length > 0 || videos.length > 0) && (
        <section className="py-24 md:py-32">
          <div className="container-x">
            <Reveal className="mb-10">
              <p className="kicker text-turquoise-deep">Experience gallery</p>
              <h2 className="display-md mt-5 text-ink">See it for yourself</h2>
            </Reveal>
            <Gallery items={gallery} />
            {videos.length > 0 && (
              <div className="mt-10 grid gap-6 md:grid-cols-2">
                {videos.map((v, i) => (
                  <VideoEmbed key={v.id ?? i} url={v.url} title={v.title || exp.title} />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 7 · Everything you need to know */}
      <section className="bg-white py-24 md:py-32">
        <div className="container-x">
          <Reveal className="mb-12">
            <p className="kicker text-coral">Everything you need to know</p>
            <h2 className="display-md mt-5 text-maroon">Before you go</h2>
          </Reveal>
          <dl className="grid gap-x-10 gap-y-8 md:grid-cols-2 lg:grid-cols-3">
            {knowItems.map((k) => (
              <div key={k.label} className="border-t-2 border-maroon/15 pt-4">
                <dt className="text-xs font-extrabold uppercase tracking-[0.16em] text-ink-soft">{k.label}</dt>
                <dd className="mt-2 whitespace-pre-line text-lg text-ink">
                  {k.value}
                  {'link' in k && k.link && (
                    <a href={k.link} target="_blank" rel="noopener noreferrer" className="mt-2 block text-base font-extrabold text-maroon underline underline-offset-4">
                      Open in Google Maps <Icon name="arrowUpRight" className="arrow h-4 w-4" />
                    </a>
                  )}
                </dd>
              </div>
            ))}
          </dl>
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            <InfoList title="What to bring" items={list(log.whatToBring)} />
            <InfoList title="Visitor guidelines" items={list(exp.visitorGuidelines)} />
            <InfoList title="Safety" items={[...list(log.safety), ...list(log.restrictions)]} />
          </div>
          {(exp.cancellationPolicy?.length || exp.reschedulingPolicy) && (
            <div className="mt-10 rounded-2xl bg-cream-deep p-7 md:p-9">
              <h3 className="font-display text-2xl font-bold text-ink">Cancellation & changes</h3>
              <ul className="mt-4 space-y-2">
                {list(exp.cancellationPolicy).map((c, i) => (
                  <li key={i} className="flex gap-3">
                    <span aria-hidden className="font-bold text-coral">
                      •
                    </span>
                    {c}
                  </li>
                ))}
              </ul>
              {exp.reschedulingPolicy && <Prose text={exp.reschedulingPolicy} className="mt-4 text-ink-soft" />}
            </div>
          )}
        </div>
      </section>

      {/* 8 · FAQs */}
      {(exp.faqs?.length ?? 0) > 0 && (
        <section className="py-24 md:py-32">
          <div className="container-x grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="kicker text-turquoise-deep">Questions</p>
              <h2 className="display-md mt-5 text-maroon">Asked & answered</h2>
              <p className="mt-4 text-ink-soft">
                More in our <Link href="/faq" className="font-bold text-maroon underline">FAQ</Link>
                {phone && (
                  <>
                    {' '}or call <a href={`tel:${phone.replace(/[^+\d]/g, '')}`} className="font-bold text-maroon underline">{phone}</a>
                  </>
                )}
                .
              </p>
            </div>
            <div className="space-y-3 lg:col-span-8">
              {exp.faqs!.map((f, i) => (
                <details key={f.id ?? i} className="group rounded-3xl bg-white px-6 py-5 ring-1 ring-ink/10 open:ring-maroon/30">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-bold [&::-webkit-details-marker]:hidden">
                    {f.question}
                    <span aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blush text-maroon transition-transform group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <Prose text={f.answer} className="mt-3 text-ink-soft" />
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 9 · Final booking */}
      {packages.length > 0 && (
        <section id="book" className="grain relative overflow-hidden bg-maroon py-24 text-cream md:py-32">
          <div className="container-x relative">
            <FinalBooking title={exp.title} contactHref={contactHref} />
          </div>
        </section>
      )}
      <MobileBookBar />
    </BookingProvider>
  )
}

function InfoList({ title, items }: { title: string; items: string[] }) {
  if (!items.length) return null
  return (
    <div className="rounded-2xl bg-cream p-7">
      <h3 className="font-display text-xl font-bold text-ink">{title}</h3>
      <ul className="mt-4 space-y-2.5">
        {items.map((it, i) => (
          <li key={i} className="flex gap-3 text-ink-soft">
            <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-turquoise" />
            {it}
          </li>
        ))}
      </ul>
    </div>
  )
}
