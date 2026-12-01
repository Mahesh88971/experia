import type { CollectionConfig } from 'payload'
import { isAdmin, isAdminField, isAdminUser } from '../access'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Studio user', plural: 'Studio users' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'email', 'role', 'canPublish'],
    group: 'Settings',
    description: 'People who can sign in to the Experia Content Studio.',
  },
  auth: {
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    tokenExpiration: 60 * 60 * 8,
    cookies: { sameSite: 'Lax' },
  },
  access: {
    // Administrators manage everyone; editors can see and update only themselves.
    read: ({ req }) => (isAdminUser(req.user as never) ? true : { id: { equals: req.user?.id } }),
    create: isAdmin,
    update: ({ req }) => (isAdminUser(req.user as never) ? true : { id: { equals: req.user?.id } }),
    delete: isAdmin,
    admin: ({ req }) => Boolean(req.user),
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'editor',
      saveToJWT: true,
      access: { create: isAdminField, update: isAdminField },
      options: [
        { label: 'Administrator — full control', value: 'admin' },
        { label: 'Editor — create, edit, save drafts, preview', value: 'editor' },
      ],
    },
    {
      name: 'canPublish',
      label: 'Editor can publish',
      type: 'checkbox',
      defaultValue: false,
      saveToJWT: true,
      access: { create: isAdminField, update: isAdminField },
      admin: {
        description: 'Administrators can always publish. Tick to let this editor publish and unpublish too.',
        condition: (data) => data?.role === 'editor',
      },
    },
  ],
}
