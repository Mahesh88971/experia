import Link from 'next/link'
import React from 'react'
import type { Setting } from '@/payload-types'
import { isSafeHttpUrl } from '@/lib/format'
import { Icon } from './Icon'
import { Logo } from './Logo'
import { NAV } from './nav'

export function Footer({ settings }: { settings: Setting }) {
  const phones = settings.phones ?? []
  const year = new Date().getFullYear()
  const brand = settings.brandName || 'JIGNASA EXPERIA'
  return (
    <footer className="grain relative overflow-hidden bg-maroon-deep text-cream">
      <div className="container-x relative z-[2] pb-10 pt-20 md:pt-28">
        <div className="grid gap-10 border-b border-cream/15 pb-16 md:grid-cols-12 md:items-end">
          <h2 className="display-lg md:col-span-8">
            Come for the places.
            <br />
            <span className="serif-accent text-marigold">Stay for the people.</span>
          </h2>
          <div className="md:col-span-4 md:text-right">
            <Link href="/experiences" className="btn btn-primary">
              Find your experience <Icon name="arrow" className="arrow h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="grid gap-12 py-16 md:grid-cols-12">
          <div className="md:col-span-5">
            <Logo brand={brand} />
            <p className="mt-6 max-w-sm text-cream/65">
              {settings.footerStatement ||
                'Curated cultural experiences that connect you with the artists, artisans, performers and storytellers of Andhra Pradesh.'}
            </p>
            {settings.parentLine && <p className="mt-5 max-w-sm font-serif text-lg italic text-blush">{settings.parentLine}</p>}
          </div>

          <nav aria-label="Footer" className="md:col-span-3">
            <h2 className="mb-5 font-sans text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-cream/45">Explore</h2>
            <ul className="space-y-3">
              {[...NAV, { href: '/contact', label: 'Contact' }].map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="link-underline text-lg">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:col-span-4">
            <h2 className="mb-5 font-sans text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-cream/45">Talk to us</h2>
            <ul className="space-y-3">
              {phones.map((p) => (
                <li key={p.id ?? p.number}>
                  <a href={`tel:${p.number.replace(/[^+\d]/g, '')}`} className="link-underline font-display text-2xl font-semibold">
                    {p.number}
                  </a>
                  {p.label && <span className="ml-2 text-sm text-cream/60">{p.label}</span>}
                </li>
              ))}
              {settings.email && (
                <li>
                  <a href={`mailto:${settings.email}`} className="link-underline">
                    {settings.email}
                  </a>
                </li>
              )}
            </ul>
            {(settings.social?.length ?? 0) > 0 && (
              <ul className="mt-6 flex flex-wrap gap-2">
                {settings.social!.filter((s) => isSafeHttpUrl(s.url)).map((s) => (
                  <li key={s.id ?? s.url}>
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className="chip border border-cream/25 hover:bg-cream hover:text-maroon">
                      {s.platform}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-cream/15 pt-6 text-sm text-cream/55 md:flex-row md:items-center md:justify-between">
          <p>
            © {year} {brand}. An initiative of JIGNASA Artverse.
          </p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            <li><Link className="link-underline" href="/privacy-policy">Privacy</Link></li>
            <li><Link className="link-underline" href="/terms">Terms</Link></li>
            <li><Link className="link-underline" href="/cancellation-policy">Cancellations &amp; refunds</Link></li>
            <li><Link className="link-underline" href="/credits">Photo credits</Link></li>
          </ul>
        </div>
      </div>

      <p aria-hidden className="pointer-events-none select-none whitespace-nowrap text-center font-display text-[22vw] font-semibold leading-[0.75] tracking-[-0.06em] text-cream/[0.06]">
        Experia
      </p>
    </footer>
  )
}
