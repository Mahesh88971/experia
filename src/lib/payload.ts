import 'server-only'
import config from '@payload-config'
import { draftMode } from 'next/headers'
import { getPayload, type Where } from 'payload'
import { cache } from 'react'
import type { Destination, Experience, Faq, FaqCategory, Home, Mood, OurStory, PageCopy, Setting } from '@/payload-types'

export const getPayloadClient = cache(() => getPayload({ config }))

/** Draft mode is only enabled by /next/preview after the Studio user is authenticated. */
async function isDraft() {
  try {
    return (await draftMode()).isEnabled
  } catch {
    return false
  }
}

const publishedOnly: Where = { _status: { equals: 'published' } }

export const getSettings = cache(async (): Promise<Setting> => {
  const payload = await getPayloadClient()
  return payload.findGlobal({ slug: 'settings', depth: 1 })
})

export const getPageCopy = cache(async (): Promise<PageCopy> => {
  const payload = await getPayloadClient()
  return payload.findGlobal({ slug: 'page-copy', depth: 1 })
})

export const getHome = cache(async (): Promise<Home> => {
  const payload = await getPayloadClient()
  const draft = await isDraft()
  return payload.findGlobal({ slug: 'home', depth: 2, draft, overrideAccess: draft })
})

export const getOurStory = cache(async (): Promise<OurStory> => {
  const payload = await getPayloadClient()
  const draft = await isDraft()
  return payload.findGlobal({ slug: 'our-story', depth: 1, draft, overrideAccess: draft })
})

export const getExperiences = cache(async (): Promise<Experience[]> => {
  const payload = await getPayloadClient()
  const draft = await isDraft()
  const res = await payload.find({
    collection: 'experiences',
    depth: 2,
    limit: 500,
    sort: 'order',
    draft,
    overrideAccess: draft,
    where: draft ? undefined : publishedOnly,
  })
  return res.docs
})

export const getExperienceBySlug = cache(async (slug: string): Promise<Experience | null> => {
  const payload = await getPayloadClient()
  const draft = await isDraft()
  const res = await payload.find({
    collection: 'experiences',
    depth: 2,
    limit: 1,
    draft,
    overrideAccess: draft,
    where: draft ? { slug: { equals: slug } } : { and: [{ slug: { equals: slug } }, publishedOnly] },
  })
  return res.docs[0] ?? null
})

export const getDestinations = cache(async (): Promise<Destination[]> => {
  const payload = await getPayloadClient()
  const draft = await isDraft()
  const res = await payload.find({
    collection: 'destinations',
    depth: 1,
    limit: 100,
    sort: 'order',
    draft,
    overrideAccess: draft,
    where: draft ? undefined : publishedOnly,
  })
  return res.docs
})

export const getMoods = cache(async (): Promise<Mood[]> => {
  const payload = await getPayloadClient()
  const res = await payload.find({ collection: 'moods', depth: 1, limit: 100, sort: 'order' })
  return res.docs
})

export const getCategories = cache(async () => {
  const payload = await getPayloadClient()
  const res = await payload.find({ collection: 'categories', depth: 0, limit: 100, sort: 'order' })
  return res.docs
})

export const getFaqs = cache(async (): Promise<{ categories: FaqCategory[]; faqs: Faq[] }> => {
  const payload = await getPayloadClient()
  const draft = await isDraft()
  const [categories, faqs] = await Promise.all([
    payload.find({ collection: 'faq-categories', limit: 100, sort: 'order', depth: 0 }),
    payload.find({
      collection: 'faqs',
      limit: 500,
      sort: 'order',
      depth: 0,
      draft,
      overrideAccess: draft,
      where: draft ? undefined : publishedOnly,
    }),
  ])
  return { categories: categories.docs, faqs: faqs.docs }
})

export const getStoryCollections = cache(async () => {
  const payload = await getPayloadClient()
  const visible: Where = { visible: { equals: true } }
  const [practitioners, engagements, partners, press, moments] = await Promise.all([
    payload.find({ collection: 'practitioners', where: visible, sort: 'order', limit: 12, depth: 1 }),
    payload.find({
      collection: 'engagements',
      where: { and: [visible, { verified: { equals: true } }] },
      sort: 'order',
      limit: 4,
      depth: 1,
    }),
    payload.find({
      collection: 'partners',
      where: { and: [visible, { verified: { equals: true } }] },
      sort: 'order',
      limit: 8,
      depth: 1,
    }),
    payload.find({ collection: 'press', where: visible, sort: 'order', limit: 3, depth: 1 }),
    payload.find({ collection: 'moments', where: visible, sort: 'order', limit: 6, depth: 1 }),
  ])
  return {
    practitioners: practitioners.docs,
    engagements: engagements.docs,
    partners: partners.docs,
    press: press.docs,
    moments: moments.docs,
  }
})
