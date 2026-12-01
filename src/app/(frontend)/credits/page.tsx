import type { Metadata } from 'next'
import React from 'react'
import { Img } from '@/components/site/Img'
import { isSafeHttpUrl } from '@/lib/format'
import { getPayloadClient } from '@/lib/payload'

export const metadata: Metadata = {
  title: 'Photo credits',
  description: 'Credits and licences for photographs used on this website.',
  alternates: { canonical: '/credits' },
}

export default async function CreditsPage() {
  const payload = await getPayloadClient()
  const media = await payload.find({
    collection: 'media',
    where: { credit: { exists: true } },
    limit: 500,
    sort: 'caption',
    depth: 0,
  })
  // One entry per distinct source photograph.
  const seen = new Set<string>()
  const items = media.docs.filter((m) => {
    const key = m.sourceUrl || m.credit || String(m.id)
    if (!m.credit || seen.has(key)) return false
    seen.add(key)
    return true
  })

  return (
    <article className="container-x pb-28 pt-16 md:pt-24">
      <p className="kicker text-coral">Credits</p>
      <h1 className="display-lg mt-6 max-w-4xl text-maroon">
        Photo <span className="serif-accent text-coral">credits</span>
      </h1>
      <p className="mt-6 max-w-2xl text-lg text-ink-soft">
        Some photographs on this site show the crafts, art forms and places of Andhra Pradesh as captured by other photographers, used
        under their licences. They were not taken at Experia experiences.
      </p>
      <ul className="mt-14 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((m) => (
          <li key={m.id} className="flex gap-4">
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl">
              <Img media={m} sizes="80px" size="thumb" />
            </div>
            <div className="text-sm">
              <p className="font-semibold text-ink">{m.caption || m.alt}</p>
              <p className="mt-1 text-ink-soft">{m.credit}</p>
              {isSafeHttpUrl(m.sourceUrl) && (
                <a href={m.sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block font-semibold text-maroon underline underline-offset-4">
                  Source &amp; licence
                </a>
              )}
            </div>
          </li>
        ))}
      </ul>
    </article>
  )
}
