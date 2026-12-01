/**
 * Gives each launch experience a richer, better-matched set of photographs:
 * card image, hero, activity images and gallery.
 *
 *   npm run seed:experience-photos      (run after seed:photos)
 *
 * Photos come from Wikimedia Commons with credits (see /credits). Each caption
 * states what and where the photo actually is — none claim to show an Experia event.
 */
import { getPayload, type Payload } from 'payload'
import config from '../payload.config'
import { ensureCommonsMedia, type CommonsPhoto } from './commons'

const P = {
  kalamkariPanel: { name: 'kalamkari-panel', title: 'File:Kalamkari design -.jpg', alt: 'A Kalamkari cloth panel with paisley and floral motifs in green, gold and red', caption: 'A Kalamkari design' },
  blockCarver: { name: 'block-carver', title: 'File:Master artist carves a woodblock for textile printing.jpg', alt: 'A master artisan holding a hand-carved wooden printing block', caption: 'A master craftsman carves a woodblock for textile printing' },
  printingByHand: { name: 'printing-by-hand', title: 'File:Printing by hand.jpg', alt: 'An artisan pressing a wooden block onto cloth to print a pattern', caption: 'Printing cloth by hand with a wooden block', focal: [55, 45] },
  practisingPrint: { name: 'practising-block-print', title: 'File:Practising hand block print.jpg', alt: 'Hands pressing an inked wooden block onto white fabric', caption: 'Practising hand block printing' },
  woodBlock: { name: 'wooden-printing-block', title: 'File:Textile printing block wooden.jpg', alt: 'A carved wooden textile printing block', caption: 'A carved wooden printing block' },
  blockCloseUp: { name: 'block-printing-close-up', title: 'File:Close up of Block Printing at Halasur village, Karnataka.jpg', alt: 'Close-up of hands block-printing paisleys onto blue cloth', caption: 'Block printing up close' },
  dashavatara: { name: 'dashavatara-kalamkari', title: 'File:Dashavatara de kalamkari, British Museum.jpg', alt: 'A Kalamkari textile depicting the ten avatars of Vishnu', caption: 'Dashavatara Kalamkari, British Museum collection' },
  undavalliInside: { name: 'undavalli-interior', title: 'File:Undavalli Caves at Mangalagiri 04.jpg', alt: 'Carved stone pillars inside the Undavalli caves', caption: 'Inside the Undavalli caves' },
  bapuMuseum: { name: 'bapu-museum', title: 'File:Bapu museum 18.jpg', alt: 'The arched stone façade of the Bapu Museum, Vijayawada', caption: 'Bapu Museum, Vijayawada' },
  gandhiRelief: { name: 'gandhi-hill-relief', title: 'File:Gandhi Hill (31).jpg', alt: 'A relief of Mahatma Gandhi walking, carved on the stupa at Gandhi Hill', caption: 'The Gandhi stupa, Gandhi Hill' },
  gandhiView: { name: 'gandhi-hill-view', title: 'File:Gandhi hill 07.jpg', alt: 'Vijayawada city and Indrakeeladri hill seen from Gandhi Hill', caption: 'Vijayawada from Gandhi Hill' },
  barrage: { name: 'prakasam-barrage', title: 'File:Indrakeeladri and Prakasam Barrage.jpg', alt: 'Prakasam Barrage across the Krishna with Indrakeeladri hill behind', caption: 'Prakasam Barrage on the Krishna' },
  kondapalliMuseum: { name: 'kondapalli-dolls-museum', title: 'File:Kondapalli Dolls-2-Govt Museum-egmore-chennai-India.jpg', alt: 'A tableau of Kondapalli dolls displayed in a museum case', caption: 'Kondapalli dolls, Government Museum, Chennai' },
  // Homepage “Hello, Experia” — energetic, people-in-motion photographs
  dhimsa: { name: 'dhimsa-dancers', title: 'File:Dhimsa Artists performance in Janapada Jathara (2018) 07.jpg', alt: 'Young Dhimsa dancers in bright saris dancing joyfully on stage', caption: 'Dhimsa — the circle dance of Andhra’s Araku hills', focal: [42, 35] },
  sankranti: { name: 'sankranti-procession', title: 'File:Sankranti festival procession in Korlagunta, Andhra Pradesh, India.jpg', alt: 'A festive Sankranti procession with a towering decorated prabha, coloured smoke and a cheering crowd', caption: 'Sankranti procession, Korlagunta, Andhra Pradesh', focal: [66, 42] },
} satisfies Record<string, CommonsPhoto>

async function mediaByFile(payload: Payload, filename: string) {
  const r = await payload.find({ collection: 'media', where: { filename: { equals: filename } }, limit: 1, overrideAccess: true })
  return r.docs[0]?.id ?? null
}

const payload = await getPayload({ config })
const id: Partial<Record<keyof typeof P, number | null>> = {}
for (const [key, photo] of Object.entries(P)) id[key as keyof typeof P] = await ensureCommonsMedia(payload, photo)

const keep = <T,>(xs: (T | null | undefined)[]) => xs.filter((x): x is T => x != null)
const gallery = (...ids: (number | null | undefined)[]) => keep(ids).map((image) => ({ image }))

async function updateExperience(slug: string, patch: (doc: Record<string, unknown>) => Record<string, unknown>) {
  const res = await payload.find({ collection: 'experiences', where: { slug: { equals: slug } }, limit: 1, depth: 0, overrideAccess: true })
  const doc = res.docs[0] as unknown as Record<string, unknown> | undefined
  if (!doc) return payload.logger.warn(`[photos] experience ${slug} not found`)
  await payload.update({
    collection: 'experiences',
    id: doc.id as number,
    overrideAccess: true,
    context: { disableRevalidate: true },
    data: { ...patch(doc), _status: 'published' } as never,
  })
  payload.logger.info(`[photos] updated ${slug}`)
}

type Activity = { image?: number | null }

// ── Pedana Kalamkari ───────────────────────────────────────
await updateExperience('pedana-kalamkari', (doc) => {
  const acts = ((doc.activities as Activity[]) ?? []).map((a, i) => ({ ...a, image: [id.blockCarver, id.printingByHand, id.practisingPrint][i] ?? a.image }))
  return {
    heroImage: id.kalamkariPanel ?? doc.heroImage,
    cardImage: id.printingByHand,
    activities: acts,
  }
})
const pedanaExtra = await Promise.all(['photo-pedana-kalamkari.jpg', 'photo-carved-blocks.jpg'].map((f) => mediaByFile(payload, f)))
await updateExperience('pedana-kalamkari', () => ({
  gallery: gallery(id.blockCloseUp, id.woodBlock, pedanaExtra[0], id.dashavatara, pedanaExtra[1]),
}))

// ── Vijayawada City Trail ──────────────────────────────────
const vjExtra = await Promise.all(['photo-island-and-river.jpg', 'photo-rock-cut-caves.jpg'].map((f) => mediaByFile(payload, f)))
await updateExperience('vijayawada-city-trail', (doc) => {
  const acts = ((doc.activities as Activity[]) ?? []).map((a) => ({ ...a }))
  return {
    cardImage: id.barrage,
    activities: acts,
    gallery: gallery(id.undavalliInside, id.bapuMuseum, vjExtra[1], id.gandhiRelief, id.gandhiView, id.barrage, vjExtra[0]),
  }
})

// ── Kondapalli ─────────────────────────────────────────────
await updateExperience('kondapalli-toy-craft', (doc) => {
  const current = ((doc.gallery as { image: number; caption?: string }[]) ?? []).map((g) => ({ image: g.image, caption: g.caption }))
  const has = current.some((g) => g.image === id.kondapalliMuseum)
  return { gallery: has || !id.kondapalliMuseum ? current : [{ image: id.kondapalliMuseum }, ...current] }
})

// ── Homepage “Hello, Experia” ──────────────────────────────
if (id.dhimsa && id.sankranti) {
  const home = (await payload.findGlobal({ slug: 'home', depth: 0, overrideAccess: true })) as unknown as Record<string, Record<string, unknown>>
  await payload.updateGlobal({
    slug: 'home',
    overrideAccess: true,
    context: { disableRevalidate: true },
    data: { intro: { ...home.intro, image: id.dhimsa, secondaryImage: id.sankranti }, _status: 'published' } as never,
  })
  payload.logger.info('[photos] updated homepage intro photos')
}

payload.logger.info('[photos] Experience photos done ✔')
process.exit(0)
