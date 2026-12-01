import Link from 'next/link'
import React from 'react'
import type { ExperienceCardData } from '@/lib/cards'
import { formatPrice } from '@/lib/format'
import { Img } from './Img'

export type CardVariant = 'tall' | 'wide' | 'square'

const shapes: Record<CardVariant, { frame: string; aspect: string }> = {
  tall: { frame: 'rounded-[2.25rem_0.75rem_2.25rem_2.25rem]', aspect: 'aspect-[4/5]' },
  wide: { frame: 'rounded-[0.75rem_2.25rem_2.25rem_2.25rem]', aspect: 'aspect-[5/4]' },
  square: { frame: 'rounded-[2.25rem_2.25rem_0.75rem_2.25rem]', aspect: 'aspect-square' },
}

export function ExperienceCard({
  exp,
  variant = 'tall',
  index,
  sizes = '(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 85vw',
}: {
  exp: ExperienceCardData
  variant?: CardVariant
  index?: number
  sizes?: string
}) {
  const shape = shapes[variant]
  return (
    <article className="group relative flex h-full flex-col">
      <div className={`relative overflow-hidden ${shape.frame} ${shape.aspect} bg-rose`}>
        <div className="absolute inset-0 transition-transform duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]">
          <Img media={exp.image} sizes={sizes} size="card" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-transparent" aria-hidden />
        <div className="absolute left-4 top-4 flex flex-wrap gap-2">
          {exp.destination && <span className="chip bg-cream/95 text-maroon">{exp.destination.name}</span>}
          {exp.featured && <span className="chip bg-marigold text-ink">Featured</span>}
        </div>
        {typeof index === 'number' && (
          <span className="absolute bottom-3 left-5 font-display text-6xl font-bold text-cream/90 drop-shadow" aria-hidden>
            {String(index + 1).padStart(2, '0')}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col pt-5">
        {exp.categories[0] && (
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-turquoise-deep">
            {exp.categories.map((c) => c.name).join(' · ')}
          </p>
        )}
        <h3 className="mt-2 font-display text-[1.7rem] font-bold leading-[1.02] text-ink">
          <Link href={`/experiences/${exp.slug}`} className="after:absolute after:inset-0 after:content-['']">
            {exp.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-3 text-[0.97rem] text-ink-soft">{exp.teaser}</p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5">
          <p className="text-sm font-semibold text-ink-soft">
            {exp.duration && <span>{exp.duration}</span>}
            {exp.price && (
              <span>
                {exp.duration && ' · '}from <strong className="text-maroon">{formatPrice(exp.price.amount, exp.price.currency)}</strong>
              </span>
            )}
          </p>
          <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-maroon">
            Discover experience
            <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          </span>
        </div>
      </div>
    </article>
  )
}
