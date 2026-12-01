import type { Metadata, Viewport } from 'next'
import { Bricolage_Grotesque, Instrument_Serif, Manrope } from 'next/font/google'
import { draftMode } from 'next/headers'
import Script from 'next/script'
import React from 'react'
import { Footer } from '@/components/site/Footer'
import { Header } from '@/components/site/Header'
import { MotionProvider } from '@/components/site/MotionProvider'
import { mediaSrc, rel, siteUrl } from '@/lib/format'
import { getSettings } from '@/lib/payload'
import './styles.css'

const display = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-bricolage', display: 'swap' })
const sans = Manrope({ subsets: ['latin'], variable: '--font-manrope', display: 'swap' })
const serif = Instrument_Serif({ subsets: ['latin'], weight: '400', style: ['normal', 'italic'], variable: '--font-instrument', display: 'swap' })

export const viewport: Viewport = { themeColor: '#7A1C2E' }

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings()
  const brand = s.brandName || 'JIGNASA EXPERIA'
  const ogImage = mediaSrc(rel(s.seo?.image), 'hero')
  const favicon = mediaSrc(rel(s.favicon))
  return {
    metadataBase: new URL(siteUrl),
    title: { default: s.seo?.title || `${brand} — Beyond Destinations. Into Experiences.`, template: `%s · ${brand}` },
    description:
      s.seo?.description ||
      'Discover Andhra Pradesh through its culture, heritage, arts and people. Curated, participatory cultural experiences by JIGNASA Artverse.',
    openGraph: { type: 'website', siteName: brand, locale: 'en_IN', images: ogImage ? [ogImage] : undefined },
    twitter: { card: 'summary_large_image' },
    icons: favicon ? { icon: favicon } : { icon: '/favicon.svg' },
  }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [settings, draft] = await Promise.all([getSettings(), draftMode()])
  const analyticsId = settings.analyticsId?.trim()

  return (
    <html lang="en-IN" className={`${display.variable} ${sans.variable} ${serif.variable}`}>
      <body className="min-h-dvh overflow-x-clip">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-marigold focus:text-ink focus:px-5 focus:py-3 focus:font-bold"
        >
          Skip to content
        </a>
        {draft.isEnabled && (
          <div className="sticky top-0 z-[90] flex items-center justify-center gap-4 bg-turquoise px-4 py-2 text-sm font-bold text-cream">
            Preview mode — you are seeing unpublished drafts.
            <a className="underline" href="/next/exit-preview">
              Exit preview
            </a>
          </div>
        )}
        <MotionProvider>
          <Header brand={settings.brandName || 'JIGNASA EXPERIA'} />
          <main id="main">{children}</main>
          <Footer settings={settings} />
        </MotionProvider>
        {analyticsId && /^G-[A-Z0-9]+$/.test(analyticsId) && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${analyticsId}`} strategy="afterInteractive" />
            <Script id="ga" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${analyticsId}',{anonymize_ip:true});`}
            </Script>
          </>
        )}
      </body>
    </html>
  )
}
