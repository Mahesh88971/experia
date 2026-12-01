import type { Metadata } from 'next'
import React from 'react'
import { FaqExplorer } from '@/components/faq/FaqExplorer'
import { ContactBlock } from '@/components/site/ContactBlock'
import { getFaqs, getPageCopy, getSettings } from '@/lib/payload'
import { HeroWords } from '@/components/site/RevealText'

export async function generateMetadata(): Promise<Metadata> {
  const copy = await getPageCopy()
  return {
    title: copy.faq?.seo?.title || 'FAQ — Good to know before you go',
    description: copy.faq?.seo?.description || 'Answers about booking, planning your visit, private experiences, cancellations and more.',
    alternates: { canonical: '/faq' },
  }
}

export default async function FaqPage() {
  const [{ faqs, categories }, copy, settings] = await Promise.all([getFaqs(), getPageCopy(), getSettings()])
  const items = faqs.map((f) => ({
    id: f.id,
    question: f.question,
    answer: f.answer,
    category: typeof f.category === 'object' ? f.category.id : f.category,
  }))

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <header className="container-x pb-14 pt-16 md:pt-24">
        <p className="kicker text-coral">FAQ</p>
        <h1 className="display-xl mt-5 max-w-5xl text-maroon">
          <HeroWords text={copy.faq?.headline || 'Good to know *before* you go.'} accentClassName="text-coral" />
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-ink-soft">
          {copy.faq?.body || 'New experiences are exciting. Figuring out the details should be easy.'}
        </p>
      </header>
      <section className="container-x pb-24">
        <FaqExplorer faqs={items} categories={categories.map((c) => ({ id: c.id, name: c.name }))} />
      </section>
      <section className="container-x pb-28">
        <ContactBlock settings={settings} headline={copy.faq?.contactHeadline} body={copy.faq?.contactBody} />
      </section>
    </>
  )
}
