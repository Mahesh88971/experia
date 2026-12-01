import type { CollectionConfig } from 'payload'
import { isAdmin, isLoggedIn } from '../access'

/**
 * Private-experience enquiries. Created only by the server action behind the
 * public form (validated + rate limited) — the REST/GraphQL create endpoint is
 * closed to anonymous visitors.
 */
export const Enquiries: CollectionConfig = {
  slug: 'enquiries',
  labels: { singular: 'Enquiry', plural: 'Enquiries' },
  admin: {
    useAsTitle: 'name',
    group: 'Enquiries',
    defaultColumns: ['name', 'organisation', 'destination', 'groupSize', 'status', 'createdAt'],
    description: 'Private and custom experience requests from the Experiences page. An enquiry is not a booking.',
  },
  defaultSort: '-createdAt',
  access: { read: isLoggedIn, create: isLoggedIn, update: isLoggedIn, delete: isAdmin },
  fields: [
    {
      name: 'status',
      type: 'select',
      defaultValue: 'new',
      admin: { position: 'sidebar' },
      options: [
        { label: 'New', value: 'new' },
        { label: 'In conversation', value: 'contacted' },
        { label: 'Confirmed offline', value: 'confirmed' },
        { label: 'Closed', value: 'closed' },
      ],
    },
    { name: 'teamNotes', label: 'Team notes', type: 'textarea', admin: { position: 'sidebar' } },
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true, admin: { width: '50%' } },
        { name: 'organisation', type: 'text', admin: { width: '50%' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'email', type: 'email', required: true, admin: { width: '50%' } },
        { name: 'phone', type: 'text', required: true, admin: { width: '50%' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'destination', type: 'text', admin: { width: '33%' } },
        { name: 'preferredDate', type: 'text', admin: { width: '33%' } },
        { name: 'groupSize', type: 'number', admin: { width: '33%' } },
      ],
    },
    { name: 'groupType', type: 'text' },
    { name: 'interests', type: 'text' },
    { name: 'requirements', type: 'textarea' },
  ],
}
