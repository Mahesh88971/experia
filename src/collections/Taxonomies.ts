import type { CollectionConfig } from 'payload'
import { anyone, isAdmin, isLoggedIn } from '../access'
import { orderField, slugField } from '../fields/shared'
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidate'

const hooks = { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] }
const access = { read: anyone, create: isLoggedIn, update: isLoggedIn, delete: isAdmin }

export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: { singular: 'Category', plural: 'Categories' },
  admin: {
    useAsTitle: 'name',
    group: 'Taxonomy',
    defaultColumns: ['name', 'slug', 'order'],
    description: 'What kind of experience it is — e.g. Arts & Crafts, Heritage, City Trails.',
  },
  defaultSort: 'order',
  access,
  hooks,
  fields: [{ name: 'name', type: 'text', required: true }, slugField('name'), orderField],
}

/**
 * Moods power both the homepage “Follow your curiosity” tiles and the
 * “Explore by mood” mode on the Experiences page.
 */
export const Moods: CollectionConfig = {
  slug: 'moods',
  labels: { singular: 'Curiosity mood', plural: 'Curiosity moods' },
  admin: {
    useAsTitle: 'tileTitle',
    group: 'Taxonomy',
    defaultColumns: ['tileTitle', 'prompt', 'showOnHome', 'order'],
    description:
      'Interest tiles (“Make Something”) and mood prompts (“I want to create something”). Tag experiences with moods to make them discoverable.',
  },
  defaultSort: 'order',
  access,
  hooks,
  fields: [
    { name: 'tileTitle', label: 'Tile title', type: 'text', required: true, admin: { description: 'e.g. “Make Something”' } },
    { name: 'prompt', label: 'Mood prompt', type: 'text', required: true, admin: { description: 'e.g. “I want to create something.”' } },
    { name: 'blurb', type: 'textarea', admin: { description: 'One short line shown on the tile.' } },
    { name: 'image', type: 'upload', relationTo: 'media' },
    {
      name: 'accent',
      type: 'select',
      defaultValue: 'marigold',
      options: ['maroon', 'marigold', 'coral', 'turquoise', 'blush'].map((c) => ({ label: c, value: c })),
    },
    { name: 'showOnHome', label: 'Show on homepage', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar' } },
    slugField('tileTitle'),
    orderField,
  ],
}
