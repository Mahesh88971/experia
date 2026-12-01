import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { DestinationsPage } from '@/components/destinations/DestinationsPage'
import { mediaSrc, rel } from '@/lib/format'
import { getDestinations } from '@/lib/payload'

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  try {
    const destinations = await getDestinations()
    return destinations.map((d) => ({ slug: d.slug }))
  } catch {
    return []
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const d = (await getDestinations()).find((x) => x.slug === slug)
  if (!d) return {}
  const image = mediaSrc(rel(d.seo?.image) ?? rel(d.heroImage), 'hero')
  return {
    title: d.seo?.title || `${d.name} — ${d.subtitle ?? 'Cultural experiences'}`,
    description: d.seo?.description || d.intro,
    alternates: { canonical: d.seo?.canonical || `/destinations/${d.slug}` },
    openGraph: { images: image ? [image] : undefined },
  }
}

export default async function Page({ params }: Props) {
  const { slug } = await params
  const destinations = await getDestinations()
  if (!destinations.some((d) => d.slug === slug)) notFound()
  return <DestinationsPage slug={slug} />
}
