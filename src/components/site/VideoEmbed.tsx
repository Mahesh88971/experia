import React from 'react'

/** Privacy-friendly embeds for YouTube / Vimeo; native player for direct MP4/WebM. Never autoplays sound. */
export function VideoEmbed({ url, title = 'Video' }: { url: string; title?: string }) {
  let src: string | null = null
  try {
    const u = new URL(url)
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return null
    if (/youtube\.com|youtu\.be/.test(u.hostname)) {
      const id = u.hostname.includes('youtu.be') ? u.pathname.slice(1) : u.searchParams.get('v') || u.pathname.split('/').pop()
      if (id && /^[\w-]{6,}$/.test(id)) src = `https://www.youtube-nocookie.com/embed/${id}?rel=0`
    } else if (/vimeo\.com/.test(u.hostname)) {
      const id = u.pathname.split('/').filter(Boolean).pop()
      if (id && /^\d+$/.test(id)) src = `https://player.vimeo.com/video/${id}?dnt=1`
    } else if (/\.(mp4|webm)(\?|$)/i.test(u.pathname)) {
      return (
        <video className="aspect-video w-full rounded-[1.5rem] bg-ink" src={url} controls preload="metadata" playsInline>
          <track kind="captions" />
        </video>
      )
    }
  } catch {
    return null
  }
  if (!src) return null
  return (
    <div className="relative aspect-video overflow-hidden rounded-[1.5rem] bg-ink">
      <iframe
        src={src}
        title={title}
        loading="lazy"
        allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        className="absolute inset-0 h-full w-full"
      />
    </div>
  )
}
