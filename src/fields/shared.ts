import type { Field, TextFieldSingleValidation } from 'payload'

/** Allow only absolute http(s) URLs — blocks javascript:, data: and similar schemes. */
export const validateHttpUrl: TextFieldSingleValidation = (value) => {
  if (!value) return true
  try {
    const url = new URL(value)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      return 'Only http:// or https:// links are allowed.'
    }
    return true
  } catch {
    return 'Enter a full URL, starting with https://'
  }
}

export const urlField = (name: string, label: string, description?: string, width?: string): Field => ({
  name,
  label,
  type: 'text',
  validate: validateHttpUrl,
  admin: { description, width },
})

const slugify = (input: string) =>
  input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[–—]/g, '-')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

export const slugField = (sourceField = 'title'): Field => ({
  name: 'slug',
  type: 'text',
  unique: true,
  index: true,
  required: true,
  admin: {
    position: 'sidebar',
    description: `Used in the page address. Generated from the ${sourceField} if left empty. Lowercase letters, numbers and hyphens only.`,
  },
  hooks: {
    beforeValidate: [
      ({ value, data }) => {
        const source = value || (data?.[sourceField] as string | undefined)
        return source ? slugify(String(source)) : value
      },
    ],
  },
})

export const seoGroup: Field = {
  name: 'seo',
  label: 'SEO & sharing',
  type: 'group',
  fields: [
    {
      name: 'title',
      type: 'text',
      admin: { description: 'Shown in search results and browser tabs. Aim for under 60 characters.' },
    },
    {
      name: 'description',
      type: 'textarea',
      maxLength: 200,
      admin: { description: 'Search result summary. Aim for 140–160 characters.' },
    },
    {
      name: 'image',
      label: 'Social sharing image',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'canonical',
      label: 'Canonical URL (optional)',
      type: 'text',
      validate: validateHttpUrl,
    },
  ],
}

export const orderField: Field = {
  name: 'order',
  label: 'Display order',
  type: 'number',
  defaultValue: 10,
  admin: { position: 'sidebar', description: 'Lower numbers appear first.' },
}

export const visibleField: Field = {
  name: 'visible',
  label: 'Show on website',
  type: 'checkbox',
  defaultValue: true,
  admin: { position: 'sidebar' },
}

/** One-item-per-row lists (inclusions, what to bring…) stay structured, not one giant text box. */
export const listField = (name: string, label: string, description?: string): Field => ({
  name,
  label,
  type: 'array',
  admin: { description, initCollapsed: false },
  labels: { singular: 'Item', plural: 'Items' },
  fields: [{ name: 'item', type: 'text', required: true }],
})
