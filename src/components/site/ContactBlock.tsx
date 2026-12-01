import Link from 'next/link'
import React from 'react'
import type { Setting } from '@/payload-types'
import { Icon } from './Icon'

export function ContactBlock({ settings, headline, body }: { settings: Setting; headline?: string | null; body?: string | null }) {
  const phones = settings.phones ?? []
  const wa = settings.whatsapp?.replace(/\D/g, '')
  return (
    <div className="relative overflow-hidden rounded-2xl bg-maroon p-8 text-cream md:p-14">
      <div className="relative grid gap-10 md:grid-cols-2 md:items-end">
        <div>
          <h2 className="display-md">{headline || 'Still curious? Talk to a human.'}</h2>
          <p className="mt-4 max-w-md text-cream/80">
            {body || 'Our team is happy to help you choose an experience, plan a group visit or answer anything else.'}
          </p>
        </div>
        <ul className="space-y-3">
          {phones.map((p) => (
            <li key={p.id ?? p.number}>
              <a href={`tel:${p.number.replace(/[^+\d]/g, '')}`} className="flex items-center justify-between rounded-2xl bg-cream/10 px-6 py-4 text-xl font-bold transition hover:bg-cream hover:text-maroon">
                {p.number} <Icon name="phone" className="h-5 w-5" />
              </a>
            </li>
          ))}
          {wa && (
            <li>
              <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between rounded-2xl bg-turquoise px-6 py-4 text-lg font-bold text-ink">
                Message on WhatsApp <Icon name="arrowUpRight" className="arrow h-4 w-4" />
              </a>
            </li>
          )}
          {settings.email && (
            <li>
              <a href={`mailto:${settings.email}`} className="flex items-center justify-between rounded-2xl bg-cream/10 px-6 py-4 font-bold transition hover:bg-cream hover:text-maroon">
                {settings.email} <Icon name="mail" className="h-5 w-5" />
              </a>
            </li>
          )}
          <li>
            <Link href="/experiences#private" className="btn btn-primary w-full">
              Plan a private experience
            </Link>
          </li>
        </ul>
      </div>
    </div>
  )
}
