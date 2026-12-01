import type { Destination, Experience, Media } from '@/payload-types'

export type Rel<T> = number | T | null | undefined

/** Resolve a populated relationship; returns null when it is only an ID. */
export function rel<T extends object>(value: Rel<T>): T | null {
  return value && typeof value === 'object' ? value : null
}

export function rels<T extends object>(values: Rel<T>[] | null | undefined): T[] {
  return (values ?? []).map((v) => rel(v)).filter((v): v is T => Boolean(v))
}

export function formatPrice(amount?: number | null, currency: string = 'INR') {
  if (typeof amount !== 'number') return ''
  try {
    return new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(amount)
  } catch {
    return `${currency} ${amount}`
  }
}

export function paragraphs(text?: string | null): string[] {
  if (!text) return []
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
}

export function isSafeHttpUrl(value?: string | null): value is string {
  if (!value) return false
  try {
    const u = new URL(value)
    return u.protocol === 'https:' || u.protocol === 'http:'
  } catch {
    return false
  }
}

export function visiblePackages(exp: Experience) {
  return (exp.packages ?? []).filter((p) => p.status !== 'hidden')
}

/** Lowest visible package price — the “from” price on cards. */
export function startingPrice(exp: Experience) {
  const pkgs = visiblePackages(exp)
  if (!pkgs.length) return null
  const cheapest = pkgs.reduce((a, b) => (b.price < a.price ? b : a))
  return { amount: cheapest.price, currency: cheapest.currency ?? 'INR' }
}

export function durationLabel(exp: Experience) {
  if (exp.logistics?.duration) return exp.logistics.duration
  const durations = Array.from(new Set(visiblePackages(exp).map((p) => p.duration)))
  return durations.join(' / ')
}

export function cardImage(exp: Experience): Media | null {
  return rel(exp.cardImage) ?? rel(exp.heroImage)
}

export function destinationName(exp: Experience) {
  const d = rel<Destination>(exp.destination)
  return d?.shortName || d?.name || ''
}

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '')

/** Payload returns absolute URLs when serverURL is set; serve same-origin media via relative paths. */
export function mediaSrc(media?: Media | null, size?: 'thumb' | 'card' | 'hero'): string | null {
  if (!media) return null
  const sized = size ? media.sizes?.[size]?.url : null
  const url = sized || media.url
  if (!url) return null
  if (url.startsWith(siteUrl)) return url.slice(siteUrl.length) || '/'
  return url
}
