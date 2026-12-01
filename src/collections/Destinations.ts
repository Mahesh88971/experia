import type { CollectionConfig } from 'payload'
import { enforcePublishPermission, isAdmin, isLoggedIn, publishedOrLoggedIn } from '../access'
import { orderField, seoGroup, slugField, urlField } from '../fields/shared'
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidate'

export const Destinations: CollectionConfig = {
  slug: 'destinations',
  labels: { singular: 'Destination', plural: 'Destinations' },
  admin: {
    useAsTitle: 'name',
    group: 'Content',
    defaultColumns: ['name', 'subtitle', 'order', '_status', 'updatedAt'],
    description:
      'Every published destination appears automatically in the Destinations carousel, ordered by Display order.',
    preview: (doc) => `/next/preview?path=${encodeURIComponent(`/destinations/${doc?.slug ?? ''}`)}`,
  },
  defaultSort: 'order',
  versions: { drafts: true, maxPerDoc: 25 },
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
        {
          label: 'Story',
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'name', type: 'text', required: true, admin: { width: '60%' } },
                {
                  name: 'shortName',
                  type: 'text',
                  admin: { width: '40%', description: 'Used on compact cards, e.g. “Vizag”.' },
                },
              ],
            },
            { name: 'subtitle', type: 'text', admin: { description: 'e.g. “The Cultural Heart of Andhra.”' } },
            {
              name: 'intro',
              label: 'Short introduction',
              type: 'textarea',
              required: true,
              admin: { description: 'Two or three sentences shown beside the destination title.' },
            },
            {
              name: 'story',
              label: 'Longer story (optional)',
              type: 'textarea',
              admin: { description: 'Separate paragraphs with a blank line.' },
            },
            {
              name: 'highlights',
              label: 'Cultural highlights',
              type: 'array',
              labels: { singular: 'Highlight', plural: 'Highlights' },
              fields: [
                { name: 'title', type: 'text', required: true },
                { name: 'text', type: 'textarea' },
              ],
            },
          ],
        },
        {
          label: 'Images & video',
          fields: [
            { name: 'heroImage', type: 'upload', relationTo: 'media', required: true },
            {
              name: 'cardImage',
              label: 'Carousel card image',
              type: 'upload',
              relationTo: 'media',
              admin: { description: 'Portrait-friendly image for the destination selector. Falls back to the hero image.' },
            },
            urlField('heroVideoUrl', 'Hero video URL (optional)', 'A muted MP4 link or a YouTube/Vimeo URL.'),
            {
              name: 'gallery',
              type: 'array',
              fields: [
                { name: 'image', type: 'upload', relationTo: 'media', required: true },
                { name: 'caption', type: 'text' },
              ],
            },
          ],
        },
        {
          label: 'Getting here',
          fields: [
            {
              name: 'gettingHere',
              type: 'group',
              label: false,
              fields: [
                { name: 'airport', label: 'Nearest airport', type: 'text' },
                { name: 'railway', label: 'Main railway station', type: 'text' },
                { name: 'localTransport', label: 'Local transport notes', type: 'textarea' },
                urlField('mapUrl', 'Map link'),
              ],
            },
          ],
        },
        { label: 'SEO', fields: [seoGroup] },
      ],
    },
    slugField('name'),
    orderField,
  ],
}
