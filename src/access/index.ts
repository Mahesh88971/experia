import type { Access, CollectionBeforeChangeHook, FieldAccess, PayloadRequest } from 'payload'
import { APIError } from 'payload'

type Role = 'admin' | 'editor'
type UserLike = { role?: Role | null; canPublish?: boolean | null } | null | undefined

export const isAdminUser = (user: UserLike): boolean => user?.role === 'admin'

/** Any signed-in studio user (administrator or editor). */
export const isLoggedIn: Access = ({ req }) => Boolean(req.user)

export const isAdmin: Access = ({ req }) => isAdminUser(req.user as UserLike)

export const isAdminField: FieldAccess = ({ req }) => isAdminUser(req.user as UserLike)

/**
 * Public visitors only ever see published documents.
 * Signed-in studio users can read drafts (needed for the admin and preview).
 */
export const publishedOrLoggedIn: Access = ({ req }) => {
  if (req.user) return true
  return { _status: { equals: 'published' } }
}

/** Collections without drafts but with a `visible` switch. */
export const visibleOrLoggedIn: Access = ({ req }) => {
  if (req.user) return true
  return { visible: { equals: true } }
}

export const anyone: Access = () => true

export const canUserPublish = (req: PayloadRequest): boolean => {
  const user = req.user as UserLike
  if (!user) return false
  return isAdminUser(user) || Boolean(user.canPublish)
}

/**
 * Editors can create, edit and save drafts. Publishing is reserved for
 * administrators, or editors an administrator has granted "Can publish".
 */
export const enforcePublishPermission: CollectionBeforeChangeHook = ({ data, req, originalDoc }) => {
  // Local API calls without a user (seed scripts, server actions) are trusted server code.
  if (!req.user) return data
  if (canUserPublish(req)) return data
  const wantsPublish = data?._status === 'published'
  const wasPublished = originalDoc?._status === 'published'
  const isDraftSave = String((req.query as Record<string, unknown>)?.draft) === 'true'
  if (wantsPublish) {
    throw new APIError(
      'Your account can save drafts but not publish. Ask an administrator to publish, or to grant you publishing rights.',
      403,
    )
  }
  if (wasPublished && !isDraftSave) {
    throw new APIError('Only users with publishing rights can unpublish content.', 403)
  }
  return data
}
