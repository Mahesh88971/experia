import React from 'react'

/**
 * Re-mounts on every navigation: a quick oxblood curtain lifts away and the
 * page settles in. Pure CSS, so it never hides content while JavaScript loads.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div aria-hidden className="page-curtain pointer-events-none fixed inset-0 z-[80] origin-top bg-maroon" />
      <div className="page-enter">{children}</div>
    </>
  )
}
