import React from 'react'

/** Arch emblem (temple doorway + a dancer's raised arc) with an editorial wordmark. */
export function Logo({ tone = 'light', brand = 'JIGNASA EXPERIA' }: { tone?: 'light' | 'dark'; brand?: string }) {
  const [first, ...rest] = brand.split(' ')
  const color = tone === 'light' ? 'text-cream' : 'text-maroon'
  return (
    <span className={`inline-flex items-center gap-3 ${color}`}>
      <svg width="30" height="36" viewBox="0 0 30 36" aria-hidden="true" className="shrink-0">
        <path d="M2 35V15C2 7.8 7.8 2 15 2s13 5.8 13 13v20" fill="none" stroke="#F2A93B" strokeWidth="2.2" />
        <path d="M8 35V17a7 7 0 0 1 14 0v18" fill="none" stroke="currentColor" strokeOpacity=".55" strokeWidth="1.4" />
        <circle cx="15" cy="10" r="2.2" fill="#D9572F" />
      </svg>
      <span className="flex flex-col leading-none">
        <span className="text-[0.58rem] font-bold tracking-[0.38em] opacity-70">{first}</span>
        <span className="mt-1 font-display text-[1.4rem] font-semibold tracking-[-0.02em]">
          {(rest.join(' ') || first).charAt(0)}
          <span className="lowercase">{(rest.join(' ') || first).slice(1)}</span>
        </span>
      </span>
    </span>
  )
}
