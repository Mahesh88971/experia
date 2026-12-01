import Link from 'next/link'
import React from 'react'
import type { ExperienceCardData } from '@/lib/cards'
import { formatPrice } from '@/lib/format'
import { Icon } from './Icon'
import { Img } from './Img'

export type CardVariant = 'tall' | 'wide' | 'square'

const shapes: Record<CardVariant, { frame: string; aspect: string }> = {
  tall: { frame: 'arch', aspect: 'aspect-[4/5]' },
  wide: { frame: 'rounded-2xl', aspect: 'aspect-[5/4]' },
  square: { frame: 'rounded-2xl', aspect: 'aspect-square' },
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
    <article className="group relative flex h-full flex-col" data-cursor="View">
      <div className={`relative overflow-hidden ${shape.frame} ${shape.aspect} bg-rose`}>
        <div className="absolute inset-0 transition-transform duration-[1.4s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.07]">
          <Img media={exp.image} sizes={sizes} size="card" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-ink/50 via-transparent to-transparent" aria-hidden />
        <div className="absolute bottom-4 left-4 flex flex-wrap gap-2">
          {exp.destination && <span className="glass chip">{exp.destination.name}</span>}
          {exp.featured && <span className="chip bg-marigold text-ink">Featured</span>}
        </div>
        {typeof index === 'number' && (
          <span
            className={`glass absolute top-4 flex h-12 w-12 items-center justify-center rounded-full font-serif text-xl italic ${variant === 'tall' ? 'left-1/2 -translate-x-1/2' : 'right-4'}`}
            aria-hidden
          >
            {String(index + 1).padStart(2, '0')}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col pt-5">
        {exp.categories[0] && (
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-turquoise">{exp.categories.map((c) => c.name).join(' · ')}</p>
        )}
        <h3 className="mt-2 font-display text-[1.75rem] font-semibold leading-[1.02] tracking-[-0.03em] text-ink">
          <Link href={`/experiences/${exp.slug}`} className="after:absolute after:inset-0 after:content-['']">
            {exp.title}
          </Link>
        </h3>
        {exp.subtitle && <p className="mt-1 font-serif text-lg italic text-maroon">{exp.subtitle}</p>}
        <p className="mt-2 line-clamp-2 text-[0.95rem] text-ink-soft">{exp.teaser}</p>
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-ink/10 pt-4 mt-5">
          <p className="flex items-center gap-2 text-sm text-ink-soft">
            {exp.duration && (
              <>
                <Icon name="clock" className="h-4 w-4" /> {exp.duration}
              </>
            )}
          </p>
          {exp.price && (
            <p className="text-sm text-ink-soft">
              from <strong className="font-display text-lg font-semibold text-maroon">{formatPrice(exp.price.amount, exp.price.currency)}</strong>
            </p>
          )}
        </div>
        <span className="sr-only">Discover experience</span>
      </div>
    </article>
  )
}
