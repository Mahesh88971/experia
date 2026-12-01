'use client'
import { motion } from 'motion/react'
import Link from 'next/link'
import React, { createContext, useContext, useState } from 'react'
import { formatPrice, isSafeHttpUrl } from '@/lib/format'
import { Icon } from '../site/Icon'

export type PackageView = {
  id: string
  name: string
  formatLabel?: string | null
  description?: string | null
  duration: string
  price: number
  currency: string
  groupMin?: number | null
  groupMax?: number | null
  ageRequirement?: string | null
  inclusions: string[]
  exclusions: string[]
  addOns: string[]
  notes?: string | null
  status: 'available' | 'paused'
  bookingUrl?: string | null
}

type Ctx = {
  packages: PackageView[]
  selected: number
  setSelected: (i: number) => void
  paused: boolean
  pausedMessage?: string | null
}
const BookingContext = createContext<Ctx | null>(null)
const useBooking = () => {
  const ctx = useContext(BookingContext)
  if (!ctx) throw new Error('BookingContext missing')
  return ctx
}

export function BookingProvider({
  packages,
  paused,
  pausedMessage,
  children,
}: {
  packages: PackageView[]
  paused: boolean
  pausedMessage?: string | null
  children: React.ReactNode
}) {
  const [selected, setSelected] = useState(0)
  return (
    <BookingContext.Provider value={{ packages, selected, setSelected, paused, pausedMessage }}>
      {children}
    </BookingContext.Provider>
  )
}

const groupLabel = (p: PackageView) =>
  p.groupMin && p.groupMax
    ? `${p.groupMin}–${p.groupMax} people`
    : p.groupMax
      ? `Up to ${p.groupMax}`
      : p.groupMin
        ? `${p.groupMin}+ people`
        : null

// ── Section 5: choose your experience ──────────────────────
export function PackageSelector() {
  const { packages, selected, setSelected } = useBooking()
  if (!packages.length) return null
  const current = packages[selected]

  return (
    <div>
      <div
        role="radiogroup"
        aria-label="Choose a package"
        className={`grid gap-4 ${packages.length > 1 ? 'md:grid-cols-2' : ''}`}
      >
        {packages.map((p, i) => {
          const isSel = i === selected
          return (
            <button
              key={p.id}
              type="button"
              role="radio"
              aria-checked={isSel}
              onClick={() => setSelected(i)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                  e.preventDefault()
                  setSelected((i + 1) % packages.length)
                } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                  e.preventDefault()
                  setSelected((i - 1 + packages.length) % packages.length)
                }
              }}
              tabIndex={isSel ? 0 : -1}
              className={`relative overflow-hidden rounded-2xl p-7 text-left transition-all duration-500 ${
                isSel
                  ? 'bg-maroon text-cream shadow-[0_30px_60px_-30px_rgba(133,43,70,0.8)]'
                  : 'bg-white text-ink ring-1 ring-ink/10 hover:ring-maroon/40'
              }`}
            >
              <span className="flex items-start justify-between gap-4">
                <span>
                  {p.formatLabel && (
                    <span
                      className={`chip mb-3 ${isSel ? 'bg-marigold text-ink' : 'bg-blush text-maroon'}`}
                    >
                      {p.formatLabel}
                    </span>
                  )}
                  <span className="block font-display text-[1.75rem] font-bold leading-tight">
                    {p.name}
                  </span>
                </span>
                <span
                  aria-hidden
                  className={`mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 ${isSel ? 'border-marigold bg-marigold' : 'border-ink/25'}`}
                >
                  {isSel && <span className="h-2.5 w-2.5 rounded-full bg-maroon" />}
                </span>
              </span>
              <span
                className={`mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold ${isSel ? 'text-cream/80' : 'text-ink-soft'}`}
              >
                <span className="inline-flex items-center gap-1.5"><Icon name="clock" /> {p.duration}</span>
                {groupLabel(p) && <span className="inline-flex items-center gap-1.5"><Icon name="people" /> {groupLabel(p)}</span>}
                {p.ageRequirement && <span>Ages {p.ageRequirement}</span>}
              </span>
              <span className="mt-6 block">
                <span
                  className={`font-display text-4xl font-bold ${isSel ? 'text-marigold' : 'text-maroon'}`}
                >
                  {formatPrice(p.price, p.currency)}
                </span>
                <span className={`ml-1 text-sm ${isSel ? 'text-cream/70' : 'text-ink-soft'}`}>
                  per person
                </span>
              </span>
              {p.status === 'paused' && (
                <span className="chip mt-3 bg-coral text-cream">Bookings paused</span>
              )}
            </button>
          )
        })}
      </div>

      <motion.div
        key={current.id}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="mt-6 grid gap-6 rounded-2xl bg-cream-deep p-7 md:grid-cols-2 md:p-9"
      >
        {current.description && (
          <p className="text-lg text-ink md:col-span-2">{current.description}</p>
        )}
        <List
          title="What’s included"
          items={current.inclusions}
          mark="✓"
          tone="text-turquoise-deep"
        />
        <div className="space-y-6">
          <List title="Not included" items={current.exclusions} mark="–" tone="text-coral" />
          <List title="Optional add-ons" items={current.addOns} mark="+" tone="text-maroon" />
        </div>
        {current.notes && (
          <p className="rounded-2xl bg-white/70 p-4 text-sm text-ink-soft md:col-span-2">
            <strong className="text-ink">Good to know: </strong>
            {current.notes}
          </p>
        )}
      </motion.div>
    </div>
  )
}

function List({
  title,
  items,
  mark,
  tone,
}: {
  title: string
  items: string[]
  mark: string
  tone: string
}) {
  if (!items.length) return null
  return (
    <div>
      <h3 className="text-xs font-extrabold uppercase tracking-[0.16em] text-ink-soft">{title}</h3>
      <ul className="mt-3 space-y-2">
        {items.map((it, i) => (
          <li key={i} className="flex gap-3">
            <span aria-hidden className={`font-bold ${tone}`}>
              {mark}
            </span>
            <span>{it}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

// ── Section 9: final booking ──────────────────────────────
export function FinalBooking({ title, contactHref }: { title: string; contactHref: string }) {
  const { packages, selected, setSelected, paused, pausedMessage } = useBooking()
  const p = packages[selected]
  if (!p) return null
  const bookable = !paused && p.status === 'available' && isSafeHttpUrl(p.bookingUrl)
  const reason = paused
    ? pausedMessage || 'Bookings for this experience are paused right now.'
    : p.status === 'paused'
      ? 'Bookings for this package are paused right now.'
      : !bookable
        ? 'Online booking for this package opens soon.'
        : null

  return (
    <div className="grid items-center gap-10 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <p className="kicker text-marigold">Ready when you are</p>
        <h2 className="display-lg mt-5">Come and be part of it.</h2>
        <p className="mt-5 max-w-xl text-lg text-cream/80">
          You’re booking <strong className="text-cream">{title.replace(/[.!?]$/, '')}</strong>. Pick your format, then
          continue to our secure booking partner to choose a date and pay.
        </p>
      </div>
      <div className="rounded-2xl bg-cream p-7 text-ink lg:col-span-5 md:p-9">
        {packages.length > 1 && (
          <label className="block">
            <span className="text-xs font-extrabold uppercase tracking-[0.16em] text-ink-soft">
              Your package
            </span>
            <select
              className="field mt-2"
              value={selected}
              onChange={(e) => setSelected(Number(e.target.value))}
            >
              {packages.map((pk, i) => (
                <option key={pk.id} value={i}>
                  {pk.name} — {formatPrice(pk.price, pk.currency)}
                </option>
              ))}
            </select>
          </label>
        )}
        <div className="mt-5 flex items-end justify-between gap-4 border-b border-ink/10 pb-5">
          <div>
            <p className="font-display text-2xl font-bold">{p.name}</p>
            <p className="text-sm text-ink-soft">{p.duration}</p>
          </div>
          <p className="text-right">
            <span className="block font-display text-4xl font-bold text-maroon">
              {formatPrice(p.price, p.currency)}
            </span>
            <span className="text-sm text-ink-soft">per person</span>
          </p>
        </div>

        {bookable ? (
          <>
            <a
              href={p.bookingUrl!}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary mt-6 w-full !min-h-14 text-lg"
            >
              Book Experience <Icon name="arrowUpRight" className="arrow h-4 w-4" />
            </a>
            <p className="mt-4 text-xs leading-relaxed text-ink-soft">
              Opens our booking partner’s page in a new tab, where you’ll choose a date and pay.
              Your booking is confirmed only when you receive a confirmation from them.
            </p>
          </>
        ) : (
          <>
            <button
              type="button"
              disabled
              className="btn mt-6 w-full !min-h-14 bg-ink/10 text-lg text-ink-soft"
            >
              Book Experience
            </button>
            <p className="mt-4 text-sm font-semibold text-maroon">{reason}</p>
            <Link href={contactHref} className="btn btn-maroon mt-4 w-full">
              Contact Experia to book
            </Link>
          </>
        )}
      </div>
    </div>
  )
}

/** Compact mobile bar that jumps to the package selector. */
export function MobileBookBar() {
  const { packages } = useBooking()
  if (!packages.length) return null
  const min = packages.reduce((a, b) => (b.price < a.price ? b : a))
  return (
    <div className="glass-dark fixed inset-x-3 bottom-3 z-40 flex items-center justify-between gap-3 rounded-full py-2 pl-6 pr-2 md:hidden">
      <span className="text-sm">
        from <strong className="text-marigold">{formatPrice(min.price, min.currency)}</strong>
      </span>
      <a href="#packages" className="btn btn-primary !min-h-10 !py-2 text-sm">
        Choose package
      </a>
    </div>
  )
}
