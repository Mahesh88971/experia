import type { CollectionConfig } from 'payload'
import { anyone, enforcePublishPermission, isAdmin, isLoggedIn, publishedOrLoggedIn } from '../access'
import { orderField, slugField } from '../fields/shared'
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidate'

const hooks = { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] }

export const FaqCategories: CollectionConfig = {
  slug: 'faq-categories',
  labels: { singular: 'FAQ topic', plural: 'FAQ topics' },
  admin: { useAsTitle: 'name', group: 'FAQ', defaultColumns: ['name', 'order'] },
  defaultSort: 'order',
  access: { read: anyone, create: isLoggedIn, update: isLoggedIn, delete: isAdmin },
  hooks,
  fields: [{ name: 'name', type: 'text', required: true }, slugField('name'), orderField],
}

export const Faqs: CollectionConfig = {
  slug: 'faqs',
  labels: { singular: 'FAQ', plural: 'FAQs' },
  admin: {
    useAsTitle: 'question',
    group: 'FAQ',
    defaultColumns: ['question', 'category', 'order', '_status'],
    description:
      'General questions for the FAQ page. Keep answers consistent with each experience’s own policies — when policies differ, point visitors to the experience page.',
  },
  defaultSort: 'order',
  versions: { drafts: true, maxPerDoc: 10 },
  access: { read: publishedOrLoggedIn, create: isLoggedIn, update: isLoggedIn, delete: isAdmin },
  hooks: { ...hooks, beforeChange: [enforcePublishPermission] },
  fields: [
    { name: 'question', type: 'text', required: true },
    { name: 'answer', type: 'textarea', required: true, admin: { description: 'Separate paragraphs with a blank line.' } },
    { name: 'category', type: 'relationship', relationTo: 'faq-categories', required: true, admin: { position: 'sidebar' } },
    orderField,
  ],
}
