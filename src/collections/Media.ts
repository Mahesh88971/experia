import type { CollectionConfig } from 'payload'
import { anyone, isLoggedIn } from '../access'
import { validateHttpUrl } from '../fields/shared'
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
    {
      name: 'credit',
      label: 'Photo credit',
      type: 'text',
      admin: { description: 'Photographer and licence. Shown on the Photo credits page. Required for Creative Commons images.' },
    },
    {
      name: 'sourceUrl',
      label: 'Source link',
      type: 'text',
      validate: validateHttpUrl,
      admin: { description: 'Where the image came from (e.g. its Wikimedia Commons page).' },
    },
    {
      name: 'graded',
      type: 'checkbox',
      defaultValue: false,
      admin: { hidden: true },
    },
    {
      name: 'isPlaceholder',
      label: 'Stand-in image',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description:
          'Tick for images that were not taken at an Experia experience (licensed stand-ins or development artwork). The dashboard counts these so they can be replaced with Experia’s own photographs.',
      },
    },
  ],
}
