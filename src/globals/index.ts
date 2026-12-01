import type { Field, GlobalConfig } from 'payload'
import { anyone, isAdmin, isLoggedIn } from '../access'
import { seoGroup, urlField } from '../fields/shared'
import { revalidateGlobal } from '../hooks/revalidate'

const hooks = { afterChange: [revalidateGlobal] }

const cta = (name: string, label: string): Field => ({
  name,
  label,
  type: 'group',
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'label', type: 'text', admin: { width: '50%' } },
        { name: 'href', label: 'Link', type: 'text', admin: { width: '50%', description: 'e.g. /experiences' } },
      ],
    },
  ],
})

const sectionOrder = (options: { label: string; value: string }[]): Field => ({
  name: 'sections',
  label: 'Section order & visibility',
  type: 'array',
  admin: { description: 'Drag to reorder sections. Untick “Visible” to hide a section without deleting its content.' },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'section', type: 'select', required: true, options, admin: { width: '70%' } },
        { name: 'visible', type: 'checkbox', defaultValue: true, admin: { width: '30%' } },
      ],
    },
  ],
})

// ───────────────────────── Homepage ─────────────────────────
export const HomePage: GlobalConfig = {
  slug: 'home',
  label: 'Homepage',
  admin: { group: 'Pages', preview: () => '/next/preview?path=%2F' },
  versions: { drafts: true, max: 20 },
  access: { read: anyone, update: isLoggedIn },
  hooks,
  fields: [
    sectionOrder([
      { label: '01 · Cinematic hero', value: 'hero' },
      { label: '02 · Hello, Experia', value: 'intro' },
      { label: '03 · Follow your curiosity', value: 'curiosity' },
      { label: '04 · Featured experiences', value: 'featured' },
      { label: '05 · Explore by destination', value: 'destinations' },
      { label: '06 · The Experia Way', value: 'way' },
      { label: '07 · Make it yours', value: 'private' },
      { label: '08 · Closing invitation', value: 'closing' },
    ]),
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Hero',
          name: 'hero',
          fields: [
            { name: 'eyebrow', type: 'text' },
            { name: 'headline', type: 'text', required: true },
            { name: 'tagline', type: 'text' },
            { name: 'body', type: 'textarea' },
            { name: 'image', type: 'upload', relationTo: 'media' },
            urlField('videoUrl', 'Muted background video URL (optional)', 'Direct MP4/WebM link. Never plays sound.'),
            cta('primaryCta', 'Primary button'),
            cta('secondaryCta', 'Secondary button'),
          ],
        },
        {
          label: 'Hello, Experia',
          name: 'intro',
          fields: [
            { name: 'kicker', type: 'text' },
            { name: 'headline', type: 'text' },
            { name: 'body', type: 'textarea' },
            { name: 'pullQuote', type: 'text' },
            { name: 'image', type: 'upload', relationTo: 'media' },
            { name: 'secondaryImage', type: 'upload', relationTo: 'media' },
          ],
        },
        {
          label: 'Curiosity',
          name: 'curiosity',
          description: 'Tiles come from the “Curiosity moods” collection (those marked Show on homepage).',
          fields: [
            { name: 'headline', type: 'text' },
            { name: 'body', type: 'textarea' },
          ],
        },
        {
          label: 'Featured',
          name: 'featured',
          fields: [
            { name: 'headline', type: 'text' },
            { name: 'body', type: 'textarea' },
            {
              name: 'experiences',
              label: 'Hand-picked experiences (4–6 recommended)',
              type: 'relationship',
              relationTo: 'experiences',
              hasMany: true,
              maxRows: 8,
              admin: { description: 'Leave empty to use experiences marked “Feature on homepage”.' },
            },
          ],
        },
        {
          label: 'Destinations',
          name: 'destinations',
          fields: [
            { name: 'headline', type: 'text' },
            { name: 'body', type: 'textarea' },
          ],
        },
        {
          label: 'Experia Way',
          name: 'way',
          description: 'The five steps themselves are edited in Site settings → Experia Way, so Home and Our Story stay in sync.',
          fields: [
            { name: 'headline', type: 'text' },
            { name: 'body', type: 'textarea' },
          ],
        },
        {
          label: 'Make it yours',
          name: 'private',
          fields: [
            { name: 'headline', type: 'text' },
            { name: 'body', type: 'textarea' },
            { name: 'audiences', type: 'array', fields: [{ name: 'item', type: 'text', required: true }] },
            { name: 'image', type: 'upload', relationTo: 'media' },
            cta('cta', 'Button'),
          ],
        },
        {
          label: 'Closing',
          name: 'closing',
          fields: [
            { name: 'headline', type: 'text' },
            { name: 'body', type: 'text' },
            cta('cta', 'Button'),
          ],
        },
        { label: 'SEO', fields: [seoGroup] },
      ],
    },
  ],
}

// ───────────────────────── Our Story ─────────────────────────
const storyBlock = (name: string, label: string, extra: Field[] = []): Field => ({
  name,
  label,
  type: 'group',
  fields: [{ name: 'kicker', type: 'text' }, { name: 'headline', type: 'text' }, { name: 'body', type: 'textarea' }, ...extra],
})

export const OurStory: GlobalConfig = {
  slug: 'our-story',
  label: 'Our Story',
  admin: { group: 'Pages', preview: () => '/next/preview?path=%2Four-story' },
  versions: { drafts: true, max: 20 },
  access: { read: anyone, update: isLoggedIn },
  hooks,
  fields: [
    sectionOrder([
      { label: '01 · Hero', value: 'hero' },
      { label: '02 · What we believe', value: 'believe' },
      { label: '03 · The Experia Way', value: 'way' },
      { label: '04 · People behind the experience', value: 'people' },
      { label: '05 · Our roots', value: 'roots' },
      { label: '06 · The company we’ve kept', value: 'company' },
      { label: '07 · Trusted collaborations', value: 'collaborations' },
      { label: '08 · Moments & In the news', value: 'moments' },
      { label: '09 · Closing invitation', value: 'closing' },
    ]),
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Narrative',
          fields: [
            storyBlock('hero', 'Hero', [
              { name: 'tagline', type: 'text' },
              { name: 'image', type: 'upload', relationTo: 'media' },
            ]),
            storyBlock('believe', 'What we believe', [
              {
                name: 'examples',
                type: 'array',
                fields: [
                  { name: 'title', type: 'text', required: true },
                  { name: 'text', type: 'textarea' },
                  { name: 'image', type: 'upload', relationTo: 'media' },
                ],
              },
            ]),
            storyBlock('way', 'The Experia Way (intro)'),
            storyBlock('people', 'People behind the experience (intro)'),
            storyBlock('roots', 'Our roots', [
              { name: 'quote', type: 'text' },
              { name: 'image', type: 'upload', relationTo: 'media' },
              { name: 'pillars', type: 'array', fields: [{ name: 'item', type: 'text', required: true }] },
            ]),
          ],
        },
        {
          label: 'Credibility',
          description:
            'The records themselves live in the Our Story collections (engagements, partners, press, moments). Sections with no visible records are hidden automatically.',
          fields: [
            storyBlock('company', 'The company we’ve kept (intro)'),
            storyBlock('collaborations', 'Trusted collaborations (intro)'),
            storyBlock('moments', 'Moments from our journey (intro)', [{ name: 'pressHeadline', type: 'text' }]),
          ],
        },
        {
          label: 'Closing',
          fields: [storyBlock('closing', 'Closing invitation', [cta('cta', 'Button')])],
        },
        { label: 'SEO', fields: [seoGroup] },
      ],
    },
  ],
}

// ───────────────────────── Page copy ─────────────────────────
export const PageCopy: GlobalConfig = {
  slug: 'page-copy',
  label: 'Page headings',
  admin: { group: 'Pages', description: 'Headlines and intros for the Experiences, Destinations and FAQ pages.' },
  access: { read: anyone, update: isLoggedIn },
  hooks,
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          name: 'experiences',
          label: 'Experiences page',
          fields: [
            { name: 'headline', type: 'text' },
            { name: 'body', type: 'textarea' },
            { name: 'moodHeadline', label: 'Explore-by-mood heading', type: 'text' },
            { name: 'privateHeadline', label: 'Private section headline', type: 'text' },
            { name: 'privateBody', label: 'Private section intro', type: 'textarea' },
            { name: 'privateAudiences', type: 'array', fields: [{ name: 'title', type: 'text', required: true }, { name: 'text', type: 'text' }] },
            { name: 'privateImage', type: 'upload', relationTo: 'media' },
            { name: 'enquiryNote', label: 'Note under the enquiry form', type: 'textarea' },
            seoGroup,
          ],
        },
        {
          name: 'destinations',
          label: 'Destinations page',
          fields: [{ name: 'headline', type: 'text' }, { name: 'body', type: 'textarea' }, seoGroup],
        },
        {
          name: 'faq',
          label: 'FAQ page',
          fields: [
            { name: 'headline', type: 'text' },
            { name: 'body', type: 'textarea' },
            { name: 'contactHeadline', type: 'text' },
            { name: 'contactBody', type: 'textarea' },
            seoGroup,
          ],
        },
      ],
    },
  ],
}

// ───────────────────────── Site settings ─────────────────────────
export const SiteSettings: GlobalConfig = {
  slug: 'settings',
  label: 'Site settings',
  admin: { group: 'Settings' },
  access: { read: anyone, update: isAdmin },
  hooks,
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Brand & contact',
          fields: [
            { name: 'brandName', type: 'text', defaultValue: 'JIGNASA EXPERIA' },
            { name: 'tagline', type: 'text' },
            { name: 'parentLine', label: 'Parent organisation line', type: 'text' },
            {
              type: 'row',
              fields: [
                { name: 'logo', type: 'upload', relationTo: 'media', admin: { width: '50%' } },
                { name: 'favicon', type: 'upload', relationTo: 'media', admin: { width: '50%' } },
              ],
            },
            {
              name: 'phones',
              label: 'Support phone numbers',
              type: 'array',
              fields: [
                { name: 'label', type: 'text' },
                { name: 'number', type: 'text', required: true },
              ],
            },
            { name: 'email', type: 'email' },
            { name: 'whatsapp', label: 'WhatsApp number (digits only, with country code)', type: 'text' },
            {
              name: 'social',
              type: 'array',
              fields: [
                { name: 'platform', type: 'select', required: true, options: ['Instagram', 'Facebook', 'YouTube', 'LinkedIn', 'X'] },
                { name: 'url', type: 'text', required: true },
              ],
            },
          ],
        },
        {
          label: 'Experia Way',
          fields: [
            {
              name: 'experiaWay',
              label: 'The five steps',
              type: 'array',
              maxRows: 7,
              fields: [
                { name: 'step', type: 'text', required: true },
                { name: 'line', type: 'text', required: true },
                { name: 'detail', type: 'textarea' },
              ],
            },
          ],
        },
        {
          label: 'Footer & legal',
          fields: [
            { name: 'footerStatement', type: 'textarea' },
            { name: 'privacyPolicy', type: 'textarea', admin: { description: 'Paragraphs separated by blank lines. Lines starting with “## ” become headings.' } },
            { name: 'terms', label: 'Terms & conditions', type: 'textarea' },
            { name: 'cancellationPolicy', label: 'Cancellation & refund policy (general page)', type: 'textarea' },
            { name: 'legalReviewed', label: 'Legal pages reviewed and approved', type: 'checkbox', defaultValue: false },
          ],
        },
        {
          label: 'Enquiries & analytics',
          fields: [
            {
              name: 'enquiryEmail',
              label: 'Enquiry notification email',
              type: 'email',
              admin: { description: 'Receives a copy of each enquiry when SMTP is configured on the server. Enquiries are always stored in the Studio.' },
            },
            { name: 'analyticsId', label: 'Analytics measurement ID (optional)', type: 'text', admin: { description: 'e.g. a Google Analytics G-XXXX ID. Leave empty to disable tracking.' } },
          ],
        },
        { label: 'Default SEO', fields: [seoGroup] },
      ],
    },
  ],
}
