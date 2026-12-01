import type { CollectionConfig } from 'payload'
import { anyone, isLoggedIn } from '../access'
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidate'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Media item', plural: 'Media library' },
  admin: {
    group: 'Content',
    description:
      'Every photograph, video and logo used on the site. Set a focal point so crops keep the important part of the image in frame.',
    defaultColumns: ['filename', 'alt', 'isPlaceholder', 'updatedAt'],
  },
  access: {
    read: anyone,
    create: isLoggedIn,
    update: isLoggedIn,
    delete: isLoggedIn,
  },
  hooks: {
    afterChange: [revalidateAfterChange],
    afterDelete: [revalidateAfterDelete],
  },
  upload: {
    staticDir: 'media',
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/svg+xml', 'video/mp4', 'video/webm'],
    focalPoint: true,
    crop: true,
    adminThumbnail: 'thumb',
    imageSizes: [
      { name: 'thumb', width: 400, height: 300, position: 'centre' },
      { name: 'card', width: 900, height: undefined },
      { name: 'hero', width: 2000, height: undefined },
    ],
  },
  fields: [
    {
      name: 'alt',
      label: 'Alt text',
      type: 'text',
      required: true,
      admin: { description: 'Describe what is in the image for people using screen readers.' },
    },
    { name: 'caption', type: 'text' },
    { name: 'credit', label: 'Photo credit', type: 'text' },
    {
      name: 'isPlaceholder',
      label: 'Placeholder image',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description:
          'Marks development artwork that is not a real Experia photograph. Replace these before launch — the dashboard lists them.',
      },
    },
  ],
}
