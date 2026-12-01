'use client'
import { motion } from 'motion/react'
import { usePathname } from 'next/navigation'
import React, { useEffect, useMemo, useState } from 'react'
import { DURATION_BUCKETS, type DurationBucket, type ExperienceCardData } from '@/lib/cards'
import { ExperienceCard } from '../site/ExperienceCard'
import { Icon } from '../site/Icon'

type Option = { value: string; label: string }
type Mood = { slug: string; prompt: string; title: string; accent?: string | null }

const PRICE_BANDS = [
  { value: 'under-1000', label: 'Under ₹1,000', test: (p: number) => p < 1000 },
  { value: '1000-2000', label: '₹1,000 – ₹2,000', test: (p: number) => p >= 1000 && p <= 2000 },
  { value: 'over-2000', label: 'Over ₹2,000', test: (p: number) => p > 2000 },
]

const FORMAT_LABELS: Record<string, string> = {
  'hands-on': 'Hands-on workshop',
  trail: 'Guided trail',
  demonstration: 'Demonstration & interaction',
  'full-day': 'Full-day journey',
  performance: 'Performance',
}

const ACCENT_BG: Record<string, string> = {
  maroon: 'bg-maroon text-cream',
  marigold: 'bg-marigold text-ink',
  coral: 'bg-coral text-cream',
  turquoise: 'bg-turquoise text-ink',
  blush: 'bg-blush text-maroon',
}

type Filters = {
  q: string
  destination: string
  category: string
  mood: string
  duration: string
  price: string
  format: string
}
const EMPTY: Filters = {
  q: '',
  destination: '',
  category: '',
  mood: '',
  duration: '',
  price: '',
  format: '',
}
const KEYS = Object.keys(EMPTY) as (keyof Filters)[]

export function CatalogExplorer({
  cards,
  destinations,
  categories,
  moods,
  initial,
  moodHeadline,
}: {
  cards: ExperienceCardData[]
  destinations: Option[]
  categories: Option[]
  moods: Mood[]
  initial: Partial<Filters> & { view?: string }
  moodHeadline?: string | null
}) {
  const pathname = usePathname()
  const [filters, setFilters] = useState<Filters>({ ...EMPTY, ...pick(initial) })
  const [view, setView] = useState<'gallery' | 'mood'>(initial.view === 'mood' ? 'mood' : 'gallery')
  const [showFilters, setShowFilters] = useState(false)

  // Shareable URLs: mirror state into the query string without reloading.
  useEffect(() => {
    const params = new URLSearchParams()
    KEYS.forEach((k) => filters[k] && params.set(k, filters[k]))
    if (view === 'mood') params.set('view', 'mood')
    const qs = params.toString()
    const next = `${pathname}${qs ? `?${qs}` : ''}${window.location.hash}`
    if (next !== `${window.location.pathname}${window.location.search}${window.location.hash}`) {
      window.history.replaceState(null, '', next)
    }
  }, [filters, view, pathname])

  const formats = useMemo(() => {
    const set = new Set(cards.flatMap((c) => c.formats))
    return Array.from(set).map((f) => ({ value: f, label: FORMAT_LABELS[f] ?? f }))
  }, [cards])

  const results = useMemo(() => {
    const q = filters.q.trim().toLowerCase()
    return cards.filter((c) => {
      if (filters.destination && c.destination?.slug !== filters.destination) return false
      if (filters.category && !c.categories.some((x) => x.slug === filters.category)) return false
      if (filters.mood && !c.moods.some((x) => x.slug === filters.mood)) return false
      if (filters.duration && !c.durationBuckets.includes(filters.duration as DurationBucket))
        return false
      if (filters.format && !c.formats.includes(filters.format)) return false
      if (filters.price) {
        const band = PRICE_BANDS.find((b) => b.value === filters.price)
        if (band && !c.prices.some(band.test)) return false
      }
      if (q) {
        const hay = [
          c.title,
          c.subtitle,
          c.teaser,
          c.destination?.name,
          ...c.categories.map((x) => x.name),
          ...c.moods.map((x) => x.title),
        ]
          .join(' ')
          .toLowerCase()
        if (!q.split(/\s+/).every((word) => hay.includes(word))) return false
      }
      return true
    })
  }, [cards, filters])

  const set = (k: keyof Filters, v: string) => setFilters((f) => ({ ...f, [k]: v }))
  const activeCount = KEYS.filter((k) => k !== 'q' && filters[k]).length + (filters.q ? 1 : 0)
  const reset = () => setFilters(EMPTY)

  return (
    <div>
      {/* Mode toggle */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Browsing mode"
          className="inline-flex rounded-full bg-cream-deep p-1.5"
        >
          {(
            [
              ['gallery', 'Gallery view'],
              ['mood', 'Explore by mood'],
            ] as const
          ).map(([v, label]) => (
            <button
              key={v}
              role="tab"
              aria-selected={view === v}
              onClick={() => setView(v)}
              className={`relative rounded-full px-5 py-2.5 text-sm font-extrabold transition-colors ${view === v ? 'text-cream' : 'text-ink-soft hover:text-ink'}`}
            >
              {view === v && (
                <motion.span
                  layoutId="mode-pill"
                  className="absolute inset-0 rounded-full bg-maroon"
                  transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                />
              )}
              <span className="relative">{label}</span>
            </button>
          ))}
        </div>
        <p className="text-sm font-bold text-ink-soft" aria-live="polite">
          {results.length} {results.length === 1 ? 'experience' : 'experiences'}
        </p>
      </div>

      {view === 'mood' ? (
        <motion.div
          key="mood"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-10"
        >
          <h2 className="display-md text-ink">{moodHeadline || 'What do you feel like today?'}</h2>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {moods.map((m) => {
              const selected = filters.mood === m.slug
              return (
                <li key={m.slug}>
                  <button
                    type="button"
                    aria-pressed={selected}
                    onClick={() => set('mood', selected ? '' : m.slug)}
                    className={`group flex w-full items-center justify-between gap-4 rounded-2xl px-6 py-5 text-left font-display text-2xl font-semibold transition-all duration-300 md:text-3xl ${
                      selected
                        ? `${ACCENT_BG[m.accent ?? 'marigold']} scale-[1.01] shadow-lg`
                        : 'bg-white text-ink hover:-translate-y-0.5 hover:shadow-md'
                    }`}
                  >
                    {m.prompt}
                    <span
                      aria-hidden
                      className={`text-xl transition-transform ${selected ? 'rotate-45' : 'group-hover:translate-x-1'}`}
                    >
                      {selected ? <Icon name="close" className="h-5 w-5" /> : <Icon name="arrow" className="h-5 w-5" />}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </motion.div>
      ) : (
        <motion.div
          key="gallery"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8"
        >
          <div className="flex flex-col gap-3 md:flex-row">
            <label className="relative flex-1">
              <span className="sr-only">Search experiences</span>
              <span
                aria-hidden
                className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-lg text-ink-soft"
              ><Icon name="search" className="h-5 w-5" /></span>
              <input
                type="search"
                value={filters.q}
                onChange={(e) => set('q', e.target.value)}
                placeholder="Search toys, block printing, caves, food…"
                className="field !rounded-full !pl-12"
              />
            </label>
            <button
              type="button"
              onClick={() => setShowFilters((s) => !s)}
              aria-expanded={showFilters}
              aria-controls="filter-panel"
              className="btn btn-ghost text-maroon md:hidden"
            >
              Filters{' '}
              {activeCount > 0 && <span className="chip bg-maroon text-cream">{activeCount}</span>}
            </button>
          </div>

          <div
            id="filter-panel"
            className={`${showFilters ? 'grid' : 'hidden'} mt-4 gap-3 sm:grid-cols-2 md:grid md:grid-cols-3 lg:grid-cols-6`}
          >
            <Select
              label="Destination"
              value={filters.destination}
              onChange={(v) => set('destination', v)}
              options={destinations}
            />
            <Select
              label="Category"
              value={filters.category}
              onChange={(v) => set('category', v)}
              options={categories}
            />
            <Select
              label="Mood"
              value={filters.mood}
              onChange={(v) => set('mood', v)}
              options={moods.map((m) => ({ value: m.slug, label: m.title }))}
            />
            <Select
              label="Duration"
              value={filters.duration}
              onChange={(v) => set('duration', v)}
              options={DURATION_BUCKETS}
            />
            <Select
              label="Price per person"
              value={filters.price}
              onChange={(v) => set('price', v)}
              options={PRICE_BANDS}
            />
            <Select
              label="Format"
              value={filters.format}
              onChange={(v) => set('format', v)}
              options={formats}
            />
          </div>
        </motion.div>
      )}

      {activeCount > 0 && (
        <div className="mt-5 flex flex-wrap items-center gap-2">
          {KEYS.filter((k) => filters[k]).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => set(k, '')}
              className="chip bg-blush text-maroon hover:bg-maroon hover:text-cream"
              aria-label={`Remove filter ${labelFor(k, filters[k], { destinations, categories, moods, formats })}`}
            >
              {labelFor(k, filters[k], { destinations, categories, moods, formats })}{' '}
              <span aria-hidden>×</span>
            </button>
          ))}
          <button
            type="button"
            onClick={reset}
            className="ml-1 text-sm font-extrabold text-maroon underline underline-offset-4"
          >
            Reset filters
          </button>
        </div>
      )}

      <motion.ul layout className="mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((c, i) => (
            <motion.li
              key={c.id}
              layout
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35 }}
              className={i % 3 === 1 ? 'lg:mt-10' : ''}
            >
              <ExperienceCard exp={c} variant={(['tall', 'square', 'wide'] as const)[i % 3]} />
            </motion.li>
          ))}
      </motion.ul>

      {results.length === 0 && (
        <div className="mt-6 rounded-2xl border-2 border-dashed border-maroon/25 p-12 text-center">
          <p className="font-display text-3xl font-bold text-maroon">Nothing matches — yet.</p>
          <p className="mt-2 text-ink-soft">
            Try fewer filters, or tell us what you’re looking for and we’ll curate it.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={reset} className="btn btn-maroon">
              Reset filters
            </button>
            <a href="#private" className="btn btn-ghost text-maroon">
              Ask for a private experience
            </a>
          </div>
        </div>
      )}
    </div>
  )
}

function pick(initial: Partial<Filters>): Partial<Filters> {
  const out: Partial<Filters> = {}
  KEYS.forEach((k) => {
    const v = initial[k]
    if (typeof v === 'string') out[k] = v.slice(0, 80)
  })
  return out
}

function labelFor(
  key: keyof Filters,
  value: string,
  opts: { destinations: Option[]; categories: Option[]; moods: Mood[]; formats: Option[] },
) {
  switch (key) {
    case 'q':
      return `“${value}”`
    case 'destination':
      return opts.destinations.find((o) => o.value === value)?.label ?? value
    case 'category':
      return opts.categories.find((o) => o.value === value)?.label ?? value
    case 'mood':
      return opts.moods.find((m) => m.slug === value)?.title ?? value
    case 'duration':
      return DURATION_BUCKETS.find((d) => d.value === value)?.label ?? value
    case 'price':
      return PRICE_BANDS.find((p) => p.value === value)?.label ?? value
    case 'format':
      return opts.formats.find((f) => f.value === value)?.label ?? value
  }
}

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  options: Option[]
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.14em] text-ink-soft">
        {label}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="field cursor-pointer appearance-none bg-[length:12px] bg-[right_1rem_center] bg-no-repeat pr-10"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%23852B46' stroke-width='2' fill='none'/%3E%3C/svg%3E\")",
        }}
      >
        <option value="">All</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  )
}
