import type { Metadata } from 'next'
import { LegalPage } from '@/components/site/LegalPage'

export const metadata: Metadata = { title: 'Privacy Policy', alternates: { canonical: '/privacy-policy' } }

export default function Page() {
  return <LegalPage field="privacyPolicy" title="Privacy Policy" />
}
