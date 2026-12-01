'use client'
import Image from 'next/image'
import React, { useState } from 'react'
import type { Media } from '@/payload-types'
import { mediaSrc, rel, type Rel } from '@/lib/format'

type Props = {
  media: Rel<Media>
  sizes?: string
  priority?: boolean
  className?: string
  size?: 'thumb' | 'card' | 'hero'
  alt?: string
  /** @deprecated kept for compatibility; badges are no longer shown */
  quietPlaceholder?: boolean
}

/**
 * Fills its (relative-positioned) parent and respects the focal point set in
 * the Media library. Photos settle in with a soft fade and de-zoom once loaded
 * (priority images show immediately so the first paint is never delayed).
 * Photo credits for licensed stand-in images are listed on /credits.
 */
export function Img({ media, sizes = '100vw', priority, className = '', size, alt }: Props) {
  const [loaded, setLoaded] = useState(Boolean(priority))
  const m = rel(media)
  const src = mediaSrc(m, size)
  if (!m || !src) {
    return <div className={`absolute inset-0 bg-gradient-to-br from-rose/60 to-maroon ${className}`} aria-hidden />
  }
  const objectPosition = `${m.focalX ?? 50}% ${m.focalY ?? 50}%`
  const isSvg = m.mimeType === 'image/svg+xml'
  return (
    <>
      {/* Warm sandstone tone while the photo loads */}
      <span aria-hidden className="absolute inset-0 bg-cream-deep" />
      <Image
        src={src}
        alt={alt ?? m.alt ?? ''}
        fill
        sizes={sizes}
        priority={priority}
        quality={80}
        unoptimized={isSvg}
        onLoad={() => setLoaded(true)}
        className={`object-cover transition-[opacity,transform] duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
          loaded ? 'scale-100 opacity-100' : 'scale-[1.06] opacity-0'
        } ${className}`}
        style={{ objectPosition }}
      />
    </>
  )
}
