import Image from 'next/image'
import React from 'react'
import type { Media } from '@/payload-types'
import { mediaSrc, rel, type Rel } from '@/lib/format'

type Props = {
  media: Rel<Media>
  sizes?: string
  priority?: boolean
  className?: string
  size?: 'thumb' | 'card' | 'hero'
  /** Hide the "placeholder" badge (e.g. on tiny thumbnails). */
  quietPlaceholder?: boolean
  alt?: string
}

/**
 * Fills its (relative-positioned) parent. Respects the focal point set in the
 * Media library and visibly flags development placeholder artwork so it is
 * never mistaken for real Experia photography.
 */
export function Img({ media, sizes = '100vw', priority, className = '', size, quietPlaceholder, alt }: Props) {
  const m = rel(media)
  const src = mediaSrc(m, size)
  if (!m || !src) {
    return <div className={`absolute inset-0 bg-gradient-to-br from-rose to-maroon ${className}`} aria-hidden />
  }
  const objectPosition = `${m.focalX ?? 50}% ${m.focalY ?? 50}%`
  const isSvg = m.mimeType === 'image/svg+xml'
  return (
    <>
      <Image
        src={src}
        alt={alt ?? m.alt ?? ''}
        fill
        sizes={sizes}
        priority={priority}
        unoptimized={isSvg}
        className={`object-cover ${className}`}
        style={{ objectPosition }}
      />
      {m.isPlaceholder && !quietPlaceholder && (
        <span className="pointer-events-none absolute bottom-2 right-2 z-[1] rounded-full bg-ink/70 px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-wider text-cream backdrop-blur">
          Placeholder image
        </span>
      )}
    </>
  )
}
