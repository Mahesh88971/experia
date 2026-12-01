import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'
import type { NextRequest } from 'next/server'
import { getPayloadClient } from '@/lib/payload'

/**
 * Entered from the Studio's "Preview" button. Only a signed-in studio user
 * (verified from their Payload session cookie) can switch on draft mode.
 */
export async function GET(req: NextRequest) {
  const path = req.nextUrl.searchParams.get('path') || '/'
  // Same-site relative paths only — prevents open redirects.
  if (!path.startsWith('/') || path.startsWith('//') || path.startsWith('/\\')) {
    return new Response('Invalid path', { status: 400 })
  }

  const payload = await getPayloadClient()
  const { user } = await payload.auth({ headers: req.headers })
  if (!user) return new Response('Sign in to the Content Studio to preview drafts.', { status: 401 })

  const dm = await draftMode()
  dm.enable()
  redirect(path)
}
