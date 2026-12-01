import React from 'react'

export function StudioLogo() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, textAlign: 'center' }}>
      <StudioMark size={56} />
      <div style={{ fontWeight: 800, letterSpacing: '0.14em', fontSize: 18, color: 'var(--theme-text)' }}>
        EXPERIA CONTENT STUDIO
      </div>
      <div style={{ fontSize: 13, opacity: 0.7 }}>JIGNASA EXPERIA · Beyond Destinations. Into Experiences.</div>
    </div>
  )
}

export function StudioIcon() {
  return <StudioMark size={26} />
}

function StudioMark({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <rect width="48" height="48" rx="14" fill="#852B46" />
      <path d="M14 33c4-10 8-17 10-17s4 9 10 17" stroke="#F4B942" strokeWidth="3.4" fill="none" strokeLinecap="round" />
      <circle cx="24" cy="12" r="3" fill="#F46D5B" />
      <path d="M12 37h24" stroke="#18AFA5" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}
