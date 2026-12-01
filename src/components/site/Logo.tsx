import React from 'react'

/** Wordmark built from type: a dancer's arc over the "E" — movement, craft and curiosity. */
export function Logo({ tone = 'light', brand = 'JIGNASA EXPERIA' }: { tone?: 'light' | 'dark'; brand?: string }) {
  const [first, ...rest] = brand.split(' ')
  const color = tone === 'light' ? 'text-cream' : 'text-maroon'
  return (
    <span className={`inline-flex items-center gap-2.5 ${color}`}>
      <svg width="34" height="34" viewBox="0 0 48 48" aria-hidden="true" className="shrink-0">
        <rect width="48" height="48" rx="14" className={tone === 'light' ? 'fill-cream/10' : 'fill-maroon'} />
        <path d="M14 33c4-10 8-17 10-17s4 9 10 17" stroke="#F4B942" strokeWidth="3.4" fill="none" strokeLinecap="round" />
        <circle cx="24" cy="12" r="3" fill="#F46D5B" />
        <path d="M12 37h24" stroke="#18AFA5" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <span className="flex flex-col leading-none">
        <span className="text-[0.62rem] font-extrabold tracking-[0.32em] opacity-80">{first}</span>
        <span className="font-display text-xl font-bold tracking-[0.06em]">{rest.join(' ') || first}</span>
      </span>
    </span>
  )
}
