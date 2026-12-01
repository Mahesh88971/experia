import Link from 'next/link'
import React from 'react'
import type { Setting } from '@/payload-types'
import { isSafeHttpUrl } from '@/lib/format'
import { Logo } from './Logo'
import { NAV } from './nav'

export function Footer({ settings }: { settings: Setting }) {
  const phones = settings.phones ?? []
  const year = new Date().getFullYear()
  return (
    <footer className="relative overflow-hidden bg-maroon-deep text-cream">
      <div className="weave h-2 opacity-90" aria-hidden />
      <div className="container-x grid gap-12 py-16 md:grid-cols-12">
        <div className="md:col-span-5">
          <Logo brand={settings.brandName || 'JIGNASA EXPERIA'} />
          <p className="mt-6 max-w-md text-cream/75">
            {settings.footerStatement ||
              'Curated cultural experiences that connect you with the artists, artisans, performers and storytellers of Andhra Pradesh.'}
          </p>
          {settings.parentLine && <p className="mt-4 text-sm font-bold text-marigold">{settings.parentLine}</p>}
        </div>

        <nav aria-label="Footer" className="md:col-span-3">
          <h2 className="mb-4 font-sans text-xs font-extrabold uppercase tracking-[0.2em] text-cream/50">Explore</h2>
          <ul className="space-y-2.5">
            {[...NAV, { href: '/contact', label: 'Contact' }].map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="link-underline font-semibold">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="md:col-span-4">
          <h2 className="mb-4 font-sans text-xs font-extrabold uppercase tracking-[0.2em] text-cream/50">Talk to us</h2>
          <ul className="space-y-2.5">
            {phones.map((p) => (
              <li key={p.id ?? p.number}>
                <a href={`tel:${p.number.replace(/[^+\d]/g, '')}`} className="link-underline text-lg font-bold">
                  {p.number}
                </a>
                {p.label && <span className="ml-2 text-sm text-cream/60">{p.label}</span>}
              </li>
            ))}
            {settings.email && (
              <li>
                <a href={`mailto:${settings.email}`} className="link-underline font-semibold">
                  {settings.email}
                </a>
              </li>
            )}
          </ul>
          {(settings.social?.length ?? 0) > 0 && (
            <ul className="mt-6 flex flex-wrap gap-2">
              {settings.social!.filter((s) => isSafeHttpUrl(s.url)).map((s) => (
                <li key={s.id ?? s.url}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="chip bg-cream/10 hover:bg-cream/20">
                    {s.platform}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="border-t border-cream/10">
        <div className="container-x flex flex-col gap-3 py-6 text-sm text-cream/60 md:flex-row md:items-center md:justify-between">
          <p>© {year} {settings.brandName || 'JIGNASA EXPERIA'}. An initiative of JIGNASA Artverse.</p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            <li><Link className="link-underline" href="/privacy-policy">Privacy Policy</Link></li>
            <li><Link className="link-underline" href="/terms">Terms &amp; Conditions</Link></li>
            <li><Link className="link-underline" href="/cancellation-policy">Cancellation &amp; Refunds</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  )
}
