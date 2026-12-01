/**
 * Replaces the generated placeholder artwork with real, freely-licensed
 * photographs from Wikimedia Commons, keeping every relationship intact
 * (the media records are updated in place).
 *
 *   npm run seed:photos
 *
 * Each image keeps its photographer, licence and source link (shown on /credits).
 * These are stand-ins: they show the real crafts and places, but were not taken
 * at Experia experiences, so they stay flagged until replaced with Experia's own.
 */
import { getPayload } from 'payload'
import config from '../payload.config'
import { gradePhoto } from './commons'

const UA = 'ExperiaSiteBuilder/1.0 (image import script)'

type Pick = { file: string; title: string; alt: string; caption: string; focal?: [number, number] }

const PICKS: Pick[] = [
  { file: 'placeholder-performer-mid-movement.jpg', title: 'File:Kuchipudi Performer DS.jpg', alt: 'A Kuchipudi dancer mid-performance', caption: 'Kuchipudi — the classical dance that takes its name from a village in Andhra Pradesh' },
  { file: 'placeholder-artisan-hands-at-work.jpg', title: 'File:Kalamkari painting.jpg', alt: 'A Kalamkari artist drawing outlines on cloth by hand', caption: 'A Kalamkari artist at work' },
  { file: 'placeholder-visitor-tries-the-craft.jpg', title: 'File:Potter shaping clay on a traditional manual potter’s wheel in India 02.jpg', alt: 'Hands shaping clay on a traditional potter’s wheel', caption: 'Hands at the potter’s wheel' },
  { file: 'placeholder-feel-the-rhythm.jpg', title: 'File:Procession at Bhadrachalam 16.jpg', alt: 'Women performing Kolatam with wooden sticks in a festival procession', caption: 'Kolatam in procession, Bhadrachalam' },
  { file: 'placeholder-make-something.jpg', title: 'File:Kondapalli toys at a house in Vijayawada.jpg', alt: 'Painted Kondapalli toy figures arranged in a home display', caption: 'Kondapalli toys at a home in Vijayawada' },
  { file: 'placeholder-uncover-stories.jpg', title: 'File:Tholu Bommalata in Janapada Jathara (2018) 02.jpg', alt: 'Tholu Bommalata leather shadow puppets lit on a screen', caption: 'Tholu Bommalata — Telugu leather shadow puppetry' },
  { file: 'placeholder-taste-the-culture.jpg', title: 'File:Andhra Combo Meal.JPG', alt: 'A traditional Andhra meal served on a banana leaf', caption: 'An Andhra meal on a banana leaf' },
  { file: 'placeholder-meet-the-makers.jpg', title: 'File:Tholu Bommalata Artists from Hyderabad 01.jpg', alt: 'Tholu Bommalata artists holding their painted leather puppets', caption: 'Tholu Bommalata artists with their puppets' },
  { file: 'placeholder-explore-somewhere-new.jpg', title: 'File:Indrakeeladri and Prakasam Barrage from Tadepalli (02).jpg', alt: 'Boats on the Krishna river with Prakasam Barrage and Indrakeeladri hill', caption: 'The Krishna at Prakasam Barrage, Vijayawada' },
  { file: 'placeholder-amaravati-vijayawada.jpg', title: 'File:Indrakeeladri and Prakasam Barrage from Tadepalli (01).jpg', alt: 'Prakasam Barrage and Indrakeeladri hill reflected in the Krishna river', caption: 'Prakasam Barrage and Indrakeeladri, Vijayawada' },
  { file: 'placeholder-amaravati-vijayawada-1.jpg', title: 'File:Undavalli Caves, Vijayawada.JPG', alt: 'The multi-storey rock-cut Undavalli caves', caption: 'Undavalli caves' },
  { file: 'placeholder-tirupati.jpg', title: 'File:Varahaswamy Temple, Tirumala 3.jpg', alt: 'The temple tank and Varahaswamy temple at Tirumala at dusk', caption: 'Varahaswamy temple and tank, Tirumala' },
  { file: 'placeholder-tirupati-1.jpg', title: 'File:Tirupati gopuram.jpg', alt: 'A towering carved temple gopuram in Tirupati', caption: 'Temple gopuram, Tirupati' },
  { file: 'placeholder-visakhapatnam.jpg', title: 'File:Visakhapatnam beach road from Kailsagiri hill.jpg', alt: 'The Visakhapatnam coastline and beach road seen from Kailasagiri hill', caption: 'The coast from Kailasagiri, Visakhapatnam' },
  { file: 'placeholder-visakhapatnam-1.jpg', title: 'File:Visakhapatnam shore.jpg', alt: 'Sunlight over the sea and rocky shore at Visakhapatnam', caption: 'The shore at Visakhapatnam' },
  { file: 'placeholder-kondapalli-toy-makers.jpg', title: 'File:Kondapalli Toys (3404488827).jpg', alt: 'A Kondapalli toy procession with a palanquin, horse and riders', caption: 'A Kondapalli toy procession' },
  { file: 'placeholder-kondapalli-toys.jpg', title: 'File:Kondapalli toys at a house in Vijayawada.jpg', alt: 'Painted Kondapalli toy figures', caption: 'Kondapalli toys' },
  { file: 'placeholder-get-to-know-the-toys.jpg', title: 'File:Kondapalli Toys from Sangraha Andhra Vijnana Kosham Volume Three (page 90B crop).jpg', alt: 'An illustrated plate of a Kondapalli peacock toy', caption: 'Kondapalli toys, from Sangraha Andhra Vijnana Kosham' },
  { file: 'placeholder-a-toy-comes-to-life.jpg', title: 'File:A (female) Kondapalli toy at Vijayawada.JPG', alt: 'Close-up of the hand-painted face of a Kondapalli toy', caption: 'Hand-painted detail on a Kondapalli toy' },
  { file: 'placeholder-the-hands-behind-the-craft.jpg', title: 'File:Kondapalli toys.jpg', alt: 'A pair of hand-painted Kondapalli toy figures', caption: 'Hand-painted Kondapalli figures' },
  { file: 'placeholder-your-turn-to-paint.jpg', title: 'File:Kondapalli Toys (3404488827).jpg', alt: 'Brightly painted Kondapalli toy figures', caption: 'Painted Kondapalli figures', focal: [70, 50] },
  { file: 'placeholder-workshop-corner.jpg', title: 'File:Kondapalli fort view.4.jpg', alt: 'The gateway of Kondapalli fort on the hill above the toy village', caption: 'Kondapalli fort, above the toy-making village' },
  { file: 'placeholder-painted-details.jpg', title: 'File:Kondapalli aerial view.jpg', alt: 'A view over the green countryside around Kondapalli', caption: 'The countryside around Kondapalli' },
  { file: 'placeholder-finished-pieces.jpg', title: 'File:A (female) Kondapalli toy at Vijayawada.JPG', alt: 'A painted Kondapalli doll', caption: 'A Kondapalli doll', focal: [50, 30] },
  { file: 'placeholder-pedana-kalamkari.jpg', title: 'File:Kalamkari Table Cloth.jpg', alt: 'A circular block-printed Kalamkari cloth with intricate motifs', caption: 'A block-printed Kalamkari cloth' },
  { file: 'placeholder-carved-blocks.jpg', title: 'File:KALAMKARI HAND PAINTED CLOTH SRIKALAHASTI AP - panoramio.jpg', alt: 'Colourful Kalamkari cloth with a peacock and lotus motifs', caption: 'Kalamkari cloth with peacock motif, Srikalahasti' },
  { file: 'placeholder-printing-in-progress.jpg', title: 'File:Kalamkari painting in progress.jpg', alt: 'A Kalamkari design being drawn onto fabric', caption: 'A Kalamkari design in progress' },
  { file: 'placeholder-vijayawada-city-trail.jpg', title: 'File:Undavalli Caves at Mangalagiri 01.jpg', alt: 'The Undavalli rock-cut caves set into a hillside', caption: 'Undavalli caves' },
  { file: 'placeholder-rock-cut-caves.jpg', title: 'File:Moghalrajpuram Caves 01.jpg', alt: 'The carved façade of the Mogalrajapuram caves', caption: 'Mogalrajapuram caves, Vijayawada' },
  { file: 'placeholder-island-and-river.jpg', title: 'File:Bhavani island sunset.jpg', alt: 'Sunset over the Krishna river at Bhavani Island', caption: 'Sunset at Bhavani Island' },
  { file: 'placeholder-private-group-experience.jpg', title: 'File:Procession at Bhadrachalam 11.jpg', alt: 'A group of women performing Kolatam together', caption: 'Kolatam performers, Bhadrachalam' },
  { file: 'placeholder-people-and-place.jpg', title: 'File:Kuchipudi 1.jpg', alt: 'A Kuchipudi dancer in a dynamic pose', caption: 'A Kuchipudi dancer' },
  { file: 'placeholder-artisans.jpg', title: 'File:Kalamkari painting.jpg', alt: 'A Kalamkari artist drawing on cloth', caption: 'A Kalamkari artist at work', focal: [40, 50] },
  { file: 'placeholder-performers.jpg', title: 'File:Kuchipudi tharangam.jpg', alt: 'A Kuchipudi dancer performing Tarangam', caption: 'Kuchipudi Tarangam' },
  { file: 'placeholder-heritage.jpg', title: 'File:LEPAKSHI TEMPLE.jpg', alt: 'Sunlight through the carved stone pillars of the Lepakshi temple', caption: 'Lepakshi temple, Andhra Pradesh' },
  { file: 'placeholder-jignasa-artverse.jpg', title: 'File:Tholu Bommalata Artists in Telangana Jateeya Samaikyatha Vajrotsavalu (17 September 2022) 01.jpg', alt: 'Tholu Bommalata puppeteers and musicians with their puppets', caption: 'Tholu Bommalata puppeteers and musicians' },
]

const strip = (h = '') => h.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

/** Wikimedia asks automated clients to go slowly; back off and retry when rate-limited. */
async function politeFetch(url: string): Promise<Response> {
  for (let attempt = 0; attempt < 8; attempt++) {
    await sleep(1200 + attempt * 8000)
    const res = await fetch(url, { headers: { 'User-Agent': UA } })
    if (res.ok && !res.headers.get('content-type')?.includes('text/plain')) return res
  }
  throw new Error(`Gave up fetching ${url}`)
}

async function info(title: string) {
  const url = `https://commons.wikimedia.org/w/api.php?action=query&format=json&titles=${encodeURIComponent(title)}&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=1280`
  const j = await politeFetch(url).then((r) => r.json())
  const page = Object.values(j.query.pages)[0] as { imageinfo?: { thumburl: string; descriptionurl: string; extmetadata: Record<string, { value: string }> }[] }
  const i = page.imageinfo?.[0]
  if (!i) throw new Error(`Not found on Commons: ${title}`)
  return {
    src: i.thumburl,
    page: i.descriptionurl,
    artist: strip(i.extmetadata.Artist?.value) || 'Unknown',
    license: i.extmetadata.LicenseShortName?.value || 'See source',
  }
}

const payload = await getPayload({ config })
const cache = new Map<string, Buffer>()
let done = 0
for (const p of PICKS) {
  const existing = await payload.find({ collection: 'media', where: { filename: { equals: p.file } }, limit: 1, overrideAccess: true })
  const doc = existing.docs[0]
  if (!doc) {
    payload.logger.warn(`[photos] skipped ${p.file} (not found — already replaced?)`)
    continue
  }
  let meta: Awaited<ReturnType<typeof info>>
  let data = cache.get(p.title)
  try {
    meta = await info(p.title)
    if (!data) {
      data = await gradePhoto(Buffer.from((await (await politeFetch(meta.src)).arrayBuffer()) as ArrayBuffer))
      cache.set(p.title, data)
    }
  } catch (err) {
    payload.logger.warn(`[photos] could not fetch ${p.title} — kept placeholder (${(err as Error).message})`)
    continue
  }
  const name = p.file.replace('placeholder-', 'photo-')
  await payload.update({
    collection: 'media',
    id: doc.id,
    overrideAccess: true,
    context: { disableRevalidate: true },
    data: {
      alt: p.alt,
      caption: p.caption,
      credit: `${meta.artist} · ${meta.license} · Wikimedia Commons`,
      sourceUrl: meta.page,
      isPlaceholder: true,
      graded: true,
      ...(p.focal ? { focalX: p.focal[0], focalY: p.focal[1] } : { focalX: 50, focalY: 50 }),
    },
    file: { data, mimetype: 'image/jpeg', name, size: data.length },
  })
  done++
  payload.logger.info(`[photos] ${done}/${PICKS.length} ${name}`)
}
payload.logger.info('[photos] Done ✔')
process.exit(0)
