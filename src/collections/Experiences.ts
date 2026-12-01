import type { CollectionConfig } from 'payload'
import { enforcePublishPermission, isAdmin, isLoggedIn, publishedOrLoggedIn } from '../access'
import { listField, orderField, seoGroup, slugField, urlField, validateHttpUrl } from '../fields/shared'
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidate'

export const Experiences: CollectionConfig = {
  slug: 'experiences',
  labels: { singular: 'Experience', plural: 'Experiences' },
  admin: {
    useAsTitle: 'title',
    group: 'Content',
    defaultColumns: ['title', 'destination', 'featured', 'order', '_status', 'updatedAt'],
    listSearchableFields: ['title', 'internalTitle', 'teaser'],
    description:
      'One record per experience. The homepage, catalogue, destination explorer and detail page all read from this same record.',
    preview: (doc) => `/next/preview?path=${encodeURIComponent(`/experiences/${doc?.slug ?? ''}`)}`,
  },
  defaultSort: 'order',
  versions: { drafts: { autosave: false }, maxPerDoc: 40 },
  trash: true,
  access: {
    read: publishedOrLoggedIn,
    create: isLoggedIn,
    update: isLoggedIn,
    delete: isAdmin,
  },
  hooks: {
    beforeChange: [enforcePublishPermission],
    afterChange: [revalidateAfterChange],
    afterDelete: [revalidateAfterDelete],
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        // ── Tab 1 ────────────────────────────────────────────────
        {
          label: '1 · Basics',
          fields: [
            { name: 'title', label: 'Experience title', type: 'text', required: true, admin: { description: 'The creative public title, e.g. “Little Toys. Big Stories.”' } },
            { name: 'subtitle', type: 'text' },
            { name: 'internalTitle', label: 'Internal reference title', type: 'text', admin: { description: 'For the team only, e.g. “Kondapalli Toy Craft Experience”.' } },
            {
              type: 'row',
              fields: [
                { name: 'destination', type: 'relationship', relationTo: 'destinations', required: true, admin: { width: '50%' } },
                { name: 'locationLabel', label: 'Location line', type: 'text', admin: { width: '50%', description: 'e.g. “Kondapalli, NTR District”' } },
              ],
            },
            { name: 'categories', type: 'relationship', relationTo: 'categories', hasMany: true },
            { name: 'moods', label: 'Mood / interest tags', type: 'relationship', relationTo: 'moods', hasMany: true },
            {
              name: 'format',
              label: 'Experience format',
              type: 'select',
              hasMany: true,
              options: [
                { label: 'Workshop / hands-on', value: 'hands-on' },
                { label: 'Guided walk or trail', value: 'trail' },
                { label: 'Demonstration & interaction', value: 'demonstration' },
                { label: 'Full-day journey', value: 'full-day' },
                { label: 'Performance', value: 'performance' },
              ],
            },
            { name: 'teaser', label: 'Card teaser', type: 'textarea', required: true, maxLength: 180, admin: { description: 'One or two lines on listing cards.' } },
            { name: 'overview', label: 'Experience overview', type: 'textarea' },
          ],
        },
        // ── Tab 2 ────────────────────────────────────────────────
        {
          label: '2 · Story & activities',
          fields: [
            { name: 'heroIntro', label: 'Hero introduction', type: 'textarea', admin: { description: 'The welcoming paragraph in the page hero.' } },
            { name: 'story', label: 'The story', type: 'textarea', admin: { description: 'Why this experience is special. Separate paragraphs with a blank line.' } },
            listField('highlights', 'Experience highlights'),
            {
              name: 'activities',
              label: "What you'll actually do",
              type: 'array',
              labels: { singular: 'Activity', plural: 'Activities' },
              admin: { description: 'Drag to reorder. Each block becomes one step on the page.' },
              fields: [
                { name: 'title', type: 'text', required: true },
                { name: 'description', type: 'textarea', required: true },
                {
                  type: 'row',
                  fields: [
                    { name: 'image', type: 'upload', relationTo: 'media', admin: { width: '50%' } },
                    urlField('videoUrl', 'Video URL (optional)', undefined, '50%'),
                  ],
                },
                {
                  name: 'packageNote',
                  label: 'Package applicability',
                  type: 'text',
                  admin: { description: 'Leave empty if every package includes it. e.g. “Create with the Toy Makers only”.' },
                },
              ],
            },
            { name: 'journeyIntro', label: 'How the experience unfolds', type: 'textarea', admin: { description: 'The visitor journey in natural language.' } },
            {
              name: 'itinerary',
              label: 'Detailed itinerary (expandable)',
              type: 'array',
              labels: { singular: 'Step', plural: 'Steps' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'time', type: 'text', admin: { width: '30%', description: 'e.g. “9:00 AM” or “First hour”' } },
                    { name: 'title', type: 'text', required: true, admin: { width: '70%' } },
                  ],
                },
                { name: 'description', type: 'textarea' },
              ],
            },
            { name: 'culturalSignificance', label: 'Cultural significance (optional)', type: 'textarea' },
          ],
        },
        // ── Tab 3 ────────────────────────────────────────────────
        {
          label: '3 · Images & videos',
          fields: [
            { name: 'heroImage', type: 'upload', relationTo: 'media', required: true },
            { name: 'cardImage', label: 'Card thumbnail', type: 'upload', relationTo: 'media', admin: { description: 'Falls back to the hero image.' } },
            urlField('heroVideoUrl', 'Hero video URL (optional)', 'Muted MP4 link, or YouTube/Vimeo URL. Plays silently behind the hero.'),
            {
              name: 'gallery',
              type: 'array',
              labels: { singular: 'Photo', plural: 'Photos' },
              fields: [
                { name: 'image', type: 'upload', relationTo: 'media', required: true },
                { name: 'caption', type: 'text' },
              ],
            },
            {
              name: 'videos',
              type: 'array',
              fields: [
                { name: 'url', type: 'text', required: true, validate: validateHttpUrl },
                { name: 'title', type: 'text' },
              ],
            },
          ],
        },
        // ── Tab 4 ────────────────────────────────────────────────
        {
          label: '4 · Packages & pricing',
          description: 'Add as many formats as you like. Visitors choose one before booking.',
          fields: [
            {
              name: 'packages',
              type: 'array',
              minRows: 1,
              labels: { singular: 'Package', plural: 'Packages' },
              admin: { components: { RowLabel: '@/components/admin/PackageRowLabel#PackageRowLabel' } },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'name', label: 'Public package name', type: 'text', required: true, admin: { width: '50%' } },
                    { name: 'formatLabel', label: 'Operational format', type: 'text', admin: { width: '50%', description: 'e.g. Micro / Premium' } },
                  ],
                },
                { name: 'description', type: 'textarea' },
                {
                  type: 'row',
                  fields: [
                    { name: 'duration', type: 'text', required: true, admin: { width: '33%', description: 'e.g. “3–3.5 hours”' } },
                    { name: 'price', label: 'Price per person', type: 'number', required: true, min: 0, admin: { width: '33%' } },
                    { name: 'currency', type: 'select', defaultValue: 'INR', options: ['INR', 'USD', 'EUR'], admin: { width: '33%' } },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'groupMin', label: 'Group size min', type: 'number', min: 1, admin: { width: '33%' } },
                    { name: 'groupMax', label: 'Group size max', type: 'number', min: 1, admin: { width: '33%' } },
                    { name: 'ageRequirement', type: 'text', admin: { width: '33%', description: 'e.g. 6+' } },
                  ],
                },
                listField('inclusions', 'Included'),
                listField('exclusions', 'Not included'),
                listField('addOns', 'Optional add-ons'),
                { name: 'notes', label: 'Important notes', type: 'textarea' },
                {
                  name: 'status',
                  label: 'Package availability',
                  type: 'select',
                  defaultValue: 'available',
                  options: [
                    { label: 'Open for booking', value: 'available' },
                    { label: 'Paused — show, but disable booking', value: 'paused' },
                    { label: 'Hidden', value: 'hidden' },
                  ],
                },
                {
                  name: 'bookingUrl',
                  label: 'External booking URL',
                  type: 'text',
                  validate: validateHttpUrl,
                  admin: { description: 'Razorpay or booking-provider link for this package. Manage all links in the “Booking links” tab.' },
                },
              ],
            },
          ],
        },
        // ── Tab 5 ────────────────────────────────────────────────
        {
          label: '5 · Schedule & logistics',
          fields: [
            {
              name: 'logistics',
              type: 'group',
              label: false,
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'operatingDays', type: 'text', admin: { width: '50%', description: 'e.g. Saturday & Sunday' } },
                    { name: 'sessionTimes', type: 'text', admin: { width: '50%', description: 'e.g. 9:00 AM and 2:00 PM' } },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'duration', type: 'text', admin: { width: '33%' } },
                    { name: 'languages', type: 'text', admin: { width: '33%' } },
                    { name: 'minimumAge', label: 'Age suitability', type: 'text', admin: { width: '33%' } },
                  ],
                },
                { name: 'meetingPoint', type: 'text' },
                urlField('mapUrl', 'Google Maps URL'),
                { name: 'pickup', label: 'Pickup & drop-off', type: 'textarea' },
                { name: 'transport', type: 'textarea' },
                { name: 'meals', type: 'textarea' },
                listField('whatToBring', 'What to bring'),
                { name: 'accessibility', type: 'textarea' },
                listField('safety', 'Safety guidelines'),
                { name: 'customBookingNotes', label: 'Custom / weekday booking notes', type: 'textarea' },
                listField('restrictions', 'Operational restrictions'),
              ],
            },
          ],
        },
        // ── Tab 6 ────────────────────────────────────────────────
        {
          label: '6 · Booking links',
          fields: [
            {
              name: 'bookingLinksOverview',
              type: 'ui',
              admin: { components: { Field: '@/components/admin/BookingLinksOverview#BookingLinksOverview' } },
            },
            {
              name: 'bookingsPaused',
              label: 'Temporarily disable all bookings for this experience',
              type: 'checkbox',
              defaultValue: false,
            },
            {
              name: 'bookingPausedMessage',
              type: 'text',
              admin: {
                condition: (data) => Boolean(data?.bookingsPaused),
                description: 'Shown instead of the Book button, e.g. “New dates announced soon.”',
              },
            },
          ],
        },
        // ── Tab 7 ────────────────────────────────────────────────
        {
          label: '7 · Policies & FAQs',
          fields: [
            listField('cancellationPolicy', 'Cancellation & refund policy', 'One rule per line.'),
            { name: 'reschedulingPolicy', type: 'textarea' },
            listField('visitorGuidelines', 'Visitor guidelines'),
            {
              name: 'faqs',
              label: 'Experience FAQs',
              type: 'array',
              labels: { singular: 'Question', plural: 'Questions' },
              fields: [
                { name: 'question', type: 'text', required: true },
                { name: 'answer', type: 'textarea', required: true },
              ],
            },
          ],
        },
        // ── Tab 8 ────────────────────────────────────────────────
        { label: '8 · SEO', fields: [seoGroup] },
      ],
    },
    slugField('title'),
    {
      name: 'featured',
      label: 'Feature on homepage',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar', description: 'Used when the homepage has no hand-picked list.' },
    },
    orderField,
  ],
}
