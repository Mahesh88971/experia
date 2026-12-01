import type { Metadata } from 'next'
import React from 'react'
import { ContactBlock } from '@/components/site/ContactBlock'
import { getSettings } from '@/lib/payload'

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Talk to the Experia team about experiences, group visits and private cultural engagements.',
  alternates: { canonical: '/contact' },
}

export default async function ContactPage() {
  const settings = await getSettings()
  return (
    <>
      <header className="container-x pb-12 pt-16 md:pt-24">
        <p className="kicker text-coral">Contact</p>
        <h1 className="display-xl mt-5 text-maroon">Let’s talk.</h1>
        <p className="mt-6 max-w-2xl text-lg text-ink-soft">
          Questions about an experience, help choosing, or planning something for your group — reach us directly.
        </p>
      </header>
      <section className="container-x pb-28">
        <ContactBlock settings={settings} headline="We’d love to hear from you." />
      </section>
    </>
  )
}
