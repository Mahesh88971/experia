import type { Metadata } from 'next'
import { LegalPage } from '@/components/site/LegalPage'

export const metadata: Metadata = { title: 'Cancellation & Refund Policy', alternates: { canonical: '/cancellation-policy' } }

export default function Page() {
  return <LegalPage field="cancellationPolicy" title="Cancellation & Refund Policy" />
}
