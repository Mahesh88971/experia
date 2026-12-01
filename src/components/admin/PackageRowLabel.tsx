'use client'
import { useRowLabel } from '@payloadcms/ui'

type PackageRow = { name?: string; price?: number; currency?: string; bookingUrl?: string; status?: string }

export function PackageRowLabel() {
  const { data, rowNumber } = useRowLabel<PackageRow>()
  const price = typeof data?.price === 'number' ? ` · ${data.currency ?? 'INR'} ${data.price.toLocaleString('en-IN')}` : ''
  const warn = !data?.bookingUrl && data?.status !== 'hidden' ? ' · ⚠ no booking link' : ''
  return <span>{`${data?.name || `Package ${(rowNumber ?? 0) + 1}`}${price}${warn}`}</span>
}
