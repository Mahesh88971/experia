'use client'
import { useFormFields } from '@payloadcms/ui'
import React from 'react'

const isSafeUrl = (value: unknown) => {
  if (typeof value !== 'string' || !value) return false
  try {
    const u = new URL(value)
    return u.protocol === 'https:' || u.protocol === 'http:'
  } catch {
    return false
  }
}

/**
 * Booking-link control room: lists every package with its link state so the
 * team can see at a glance which Book buttons will work on the live page.
 * Links themselves are edited on each package (tab 4) — this keeps a single
 * source of truth per package.
 */
export function BookingLinksOverview() {
  const fields = useFormFields(([f]) => f)
  const count = Number(fields?.packages?.value ?? 0) || 0
  const paused = Boolean(fields?.bookingsPaused?.value)

  const rows = Array.from({ length: count }, (_, i) => ({
    name: (fields?.[`packages.${i}.name`]?.value as string) || `Package ${i + 1}`,
    url: fields?.[`packages.${i}.bookingUrl`]?.value as string | undefined,
    status: (fields?.[`packages.${i}.status`]?.value as string) || 'available',
  }))

  const box: React.CSSProperties = {
    border: '1px solid var(--theme-elevation-150)',
    borderRadius: 12,
    padding: '16px 18px',
    marginBottom: 24,
    background: 'var(--theme-elevation-50)',
  }

  return (
    <div style={box}>
      <h3 style={{ margin: '0 0 4px' }}>Booking links</h3>
      <p style={{ margin: '0 0 14px', opacity: 0.75 }}>
        Each package sends visitors to its own external booking page (e.g. Razorpay). Edit links in tab 4 · Packages. Only
        https:// or http:// links are accepted. A package without a valid link shows “Contact Experia” instead of a Book
        button.
      </p>
      {paused && (
        <p style={{ color: '#b45309', fontWeight: 600 }}>
          All bookings for this experience are currently disabled (see the switch below).
        </p>
      )}
      {rows.length === 0 && <p>No packages yet — add one in tab 4.</p>}
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <tbody>
          {rows.map((r, i) => {
            const ok = isSafeUrl(r.url)
            const state =
              r.status === 'hidden'
                ? { text: 'Hidden package', color: 'var(--theme-elevation-500)' }
                : r.status === 'paused'
                  ? { text: 'Paused — Book button disabled', color: '#b45309' }
                  : ok
                    ? { text: 'Live — Book button active', color: '#0f766e' }
                    : { text: r.url ? '⚠ Invalid link' : '⚠ Missing booking link', color: '#b91c1c' }
            return (
              <tr key={i} style={{ borderTop: '1px solid var(--theme-elevation-100)' }}>
                <td style={{ padding: '10px 8px', fontWeight: 600 }}>{r.name}</td>
                <td style={{ padding: '10px 8px', wordBreak: 'break-all', opacity: 0.8 }}>
                  {r.url ? (
                    <a href={ok ? r.url : undefined} target="_blank" rel="noopener noreferrer">
                      {r.url}
                    </a>
                  ) : (
                    '—'
                  )}
                </td>
                <td style={{ padding: '10px 8px', color: state.color, fontWeight: 600, whiteSpace: 'nowrap' }}>{state.text}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
