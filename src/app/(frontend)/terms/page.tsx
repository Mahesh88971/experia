import type { Metadata } from 'next'
import { LegalPage } from '@/components/site/LegalPage'

export const metadata: Metadata = { title: 'Terms & Conditions', alternates: { canonical: '/terms' } }

export default function Page() {
  return <LegalPage field="terms" title="Terms & Conditions" />
}
