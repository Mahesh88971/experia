import type { CollectionConfig } from 'payload'
import { isAdmin, isLoggedIn, visibleOrLoggedIn } from '../access'
import { orderField, urlField, visibleField } from '../fields/shared'
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidate'

const base = {
  access: { read: visibleOrLoggedIn, create: isLoggedIn, update: isLoggedIn, delete: isAdmin },
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
  defaultSort: 'order',
}

export const Practitioners: CollectionConfig = {
  ...base,
  slug: 'practitioners',
  labels: { singular: 'Cultural practitioner', plural: 'Cultural practitioners' },
  admin: {
    useAsTitle: 'name',
    group: 'Our Story',
    defaultColumns: ['name', 'practice', 'visible', 'order'],
    description: 'Artisans, performers and storytellers featured in “The People Behind the Experience”. Use real people, with their consent.',
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'practice', type: 'text', admin: { description: 'e.g. Kondapalli toy artisan' } },
    { name: 'place', type: 'text' },
    { name: 'portrait', type: 'upload', relationTo: 'media' },
    { name: 'story', label: 'Short personal story', type: 'textarea' },
    { name: 'experience', label: 'Related experience', type: 'relationship', relationTo: 'experiences' },
    visibleField,
    orderField,
  ],
}

export const Engagements: CollectionConfig = {
  ...base,
  slug: 'engagements',
  labels: { singular: 'Distinguished engagement', plural: 'Distinguished engagements' },
  admin: {
    useAsTitle: 'eventName',
    group: 'Our Story',
    defaultColumns: ['guestName', 'eventName', 'year', 'verified', 'visible'],
    description:
      'Verified engagements hosted or facilitated by JIGNASA. Only records marked “Verified” are shown publicly. Never imply a guest endorses Experia.',
  },
  fields: [
    { name: 'photo', type: 'upload', relationTo: 'media', required: true },
    { name: 'guestName', type: 'text', required: true },
    { name: 'designation', label: 'Official designation at the time', type: 'text', required: true },
    { name: 'eventName', type: 'text', required: true },
    {
      type: 'row',
      fields: [
        { name: 'city', type: 'text', admin: { width: '50%' } },
        { name: 'year', type: 'text', admin: { width: '50%' } },
      ],
    },
    {
      name: 'category',
      type: 'select',
      options: [
        { label: 'Ambassadorial & diplomatic', value: 'diplomatic' },
        { label: 'Foreign ministers & international delegations', value: 'international' },
        { label: 'Distinguished institutional guests', value: 'institutional' },
        { label: 'Cultural & public-sector', value: 'public' },
      ],
    },
    { name: 'role', label: "JIGNASA's exact role", type: 'text', required: true, admin: { description: 'e.g. “Hosted the cultural programme”' } },
    { name: 'verified', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar', description: 'Tick only after the details are confirmed.' } },
    visibleField,
    orderField,
  ],
}

export const Partners: CollectionConfig = {
  ...base,
  slug: 'partners',
  labels: { singular: 'Partner organisation', plural: 'Partner organisations' },
  admin: {
    useAsTitle: 'name',
    group: 'Our Story',
    defaultColumns: ['name', 'relationship', 'verified', 'visible'],
    description: 'Logos for “Trusted Collaborations”. Record the exact relationship — not every collaborator is a client.',
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'logo', type: 'upload', relationTo: 'media', required: true },
    {
      name: 'relationship',
      type: 'select',
      required: true,
      options: [
        { label: 'Client', value: 'client' },
        { label: 'Collaborator', value: 'collaborator' },
        { label: 'Host institution', value: 'host' },
        { label: 'Partner', value: 'partner' },
        { label: 'Supporter', value: 'supporter' },
      ],
    },
    { name: 'caption', type: 'text' },
    urlField('url', 'Website link (optional)'),
    { name: 'verified', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar' } },
    visibleField,
    orderField,
  ],
}

export const Press: CollectionConfig = {
  ...base,
  slug: 'press',
  labels: { singular: 'Press clipping', plural: 'In the news' },
  admin: { useAsTitle: 'headline', group: 'Our Story', defaultColumns: ['headline', 'publication', 'date', 'visible'] },
  fields: [
    { name: 'image', label: 'Clipping image', type: 'upload', relationTo: 'media', required: true },
    { name: 'publication', type: 'text', required: true },
    { name: 'date', type: 'date', admin: { date: { pickerAppearance: 'dayOnly' } } },
    { name: 'headline', type: 'text', required: true },
    urlField('url', 'Source link (optional)'),
    visibleField,
    orderField,
  ],
}

export const Moments: CollectionConfig = {
  ...base,
  slug: 'moments',
  labels: { singular: 'Journey moment', plural: 'Moments from our journey' },
  admin: { useAsTitle: 'caption', group: 'Our Story', defaultColumns: ['caption', 'year', 'visible', 'order'] },
  fields: [
    { name: 'image', type: 'upload', relationTo: 'media', required: true },
    { name: 'caption', type: 'text', required: true },
    { name: 'year', type: 'text' },
    visibleField,
    orderField,
  ],
}
