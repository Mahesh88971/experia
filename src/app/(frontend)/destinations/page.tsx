import type { Metadata } from 'next'
import { DestinationsPage } from '@/components/destinations/DestinationsPage'
import { getPageCopy } from '@/lib/payload'

export async function generateMetadata(): Promise<Metadata> {
  const copy = await getPageCopy()
  return {
    title: copy.destinations?.seo?.title || 'Destinations',
    description:
      copy.destinations?.seo?.description ||
      'Amaravati–Vijayawada, Tirupati and Visakhapatnam — explore the culture, heritage and people of each destination.',
    alternates: { canonical: '/destinations' },
  }
}

export default function Page() {
  return <DestinationsPage />
}
