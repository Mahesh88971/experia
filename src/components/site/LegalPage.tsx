import React from 'react'
import { getSettings } from '@/lib/payload'
import { Prose } from './Prose'

type Field = 'privacyPolicy' | 'terms' | 'cancellationPolicy'

export async function LegalPage({ field, title }: { field: Field; title: string }) {
  const settings = await getSettings()
  const text = settings[field]
  return (
    <article className="container-x max-w-4xl pb-28 pt-16 md:pt-24">
      <p className="kicker text-coral">Policies</p>
      <h1 className="display-lg mt-5 text-maroon">{title}</h1>
      {!settings.legalReviewed && (
        <p className="mt-8 rounded-2xl bg-marigold/25 p-4 text-sm font-semibold text-ink">
          Draft — this policy is awaiting final review by the Experia team. For anything specific to an experience, the terms shown on
          that experience’s page apply.
        </p>
      )}
      {text ? (
        <Prose text={text} className="mt-10 text-lg leading-relaxed text-ink" />
      ) : (
        <p className="mt-10 text-lg text-ink-soft">This page is being prepared. Please contact us with any questions.</p>
      )}
    </article>
  )
}
