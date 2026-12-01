import type { Category, Destination, Experience, Media, Mood } from '@/payload-types'
import { cardImage, durationLabel, rel, rels, startingPrice, visiblePackages } from './format'

/** Lean, serialisable shape sent to client components (keeps page payloads small). */
export type ExperienceCardData = {
  id: number
  slug: string
  title: string
  subtitle?: string | null
  teaser: string
  destination: { slug: string; name: string } | null
  categories: { slug: string; name: string }[]
  moods: { slug: string; title: string }[]
  formats: string[]
  duration: string
  durationBuckets: DurationBucket[]
  prices: number[]
  price: { amount: number; currency: string } | null
  image: Media | null
  featured: boolean
}

export type DurationBucket = 'short' | 'half' | 'full'
export const DURATION_BUCKETS: { value: DurationBucket; label: string }[] = [
  { value: 'short', label: 'Up to 2½ hours' },
  { value: 'half', label: 'Half day' },
  { value: 'full', label: 'Full day' },
]

function bucketFor(text: string): DurationBucket | null {
  if (/full[\s-]?day/i.test(text)) return 'full'
  const nums = (text.match(/\d+(\.\d+)?/g) ?? []).map(Number)
  if (!nums.length) return null
  const hours = Math.max(...nums)
  if (hours <= 2.5) return 'short'
  if (hours <= 5) return 'half'
  return 'full'
}

/** Strip heavy fields from media for the client; keep what <Img> needs. */
function slimMedia(m: Media | null): Media | null {
  if (!m) return null
  return {
    id: m.id,
    alt: m.alt,
    url: m.url,
    mimeType: m.mimeType,
    width: m.width,
    height: m.height,
    focalX: m.focalX,
    focalY: m.focalY,
    isPlaceholder: m.isPlaceholder,
    sizes: m.sizes ? { card: m.sizes.card, thumb: m.sizes.thumb } : undefined,
    updatedAt: m.updatedAt,
    createdAt: m.createdAt,
  } as Media
}

export function toCard(exp: Experience): ExperienceCardData {
  const dest = rel<Destination>(exp.destination)
  const pkgs = visiblePackages(exp)
  const buckets = new Set<DurationBucket>()
  for (const p of pkgs) {
    const b = bucketFor(p.duration)
    if (b) buckets.add(b)
  }
  return {
    id: exp.id,
    slug: exp.slug,
    title: exp.title,
    subtitle: exp.subtitle,
    teaser: exp.teaser,
    destination: dest ? { slug: dest.slug, name: dest.shortName || dest.name } : null,
    categories: rels<Category>(exp.categories).map((c) => ({ slug: c.slug, name: c.name })),
    moods: rels<Mood>(exp.moods).map((m) => ({ slug: m.slug, title: m.tileTitle })),
    formats: (exp.format ?? []) as string[],
    duration: durationLabel(exp),
    durationBuckets: Array.from(buckets),
    prices: pkgs.map((p) => p.price),
    price: startingPrice(exp),
    image: slimMedia(cardImage(exp)),
    featured: Boolean(exp.featured),
  }
}
