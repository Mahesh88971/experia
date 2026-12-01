import type { MetadataRoute } from 'next'
import { siteUrl } from '@/lib/format'
import { getDestinations, getExperiences } from '@/lib/payload'

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [experiences, destinations] = await Promise.all([getExperiences(), getDestinations()])
  const statics = ['', '/experiences', '/destinations', '/our-story', '/faq', '/contact', '/privacy-policy', '/terms', '/cancellation-policy']
  return [
    ...statics.map((p) => ({ url: `${siteUrl}${p}`, changeFrequency: 'weekly' as const, priority: p === '' ? 1 : 0.7 })),
    ...experiences.map((e) => ({ url: `${siteUrl}/experiences/${e.slug}`, lastModified: e.updatedAt, priority: 0.9 })),
    ...destinations.map((d) => ({ url: `${siteUrl}/destinations/${d.slug}`, lastModified: d.updatedAt, priority: 0.8 })),
  ]
}
