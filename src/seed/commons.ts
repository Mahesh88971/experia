/** Helpers for importing freely-licensed photos from Wikimedia Commons, politely. */
import type { Payload } from 'payload'
import sharp from 'sharp'

const UA = 'ExperiaSiteBuilder/1.0 (image import script)'
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
const strip = (h = '') => h.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()

/**
 * Experia's house grade: a touch more colour, gentle contrast and a warm
 * turmeric cast, so photos from many photographers sit together as one set.
 */
export async function gradePhoto(input: Buffer): Promise<Buffer> {
  return sharp(input)
    .rotate()
    .modulate({ saturation: 1.12, brightness: 1.02 })
    .linear(1.06, -6)
    .recomb([
      [1.04, 0.02, 0],
      [0, 1.0, 0],
      [0, 0.02, 0.93],
    ])
    .jpeg({ quality: 84, mozjpeg: true })
    .toBuffer()
}

/** Wikimedia asks automated clients to go slowly; back off and retry when rate-limited. */
export async function politeFetch(url: string): Promise<Response> {
  for (let attempt = 0; attempt < 8; attempt++) {
    await sleep(1200 + attempt * 8000)
    const res = await fetch(url, { headers: { 'User-Agent': UA } })
    if (res.ok && !res.headers.get('content-type')?.includes('text/plain')) return res
  }
  throw new Error(`Gave up fetching ${url}`)
}

export async function commonsInfo(title: string) {
  // 1280 is one of Wikimedia's standard (cached) thumbnail widths.
  const url = `https://commons.wikimedia.org/w/api.php?action=query&format=json&titles=${encodeURIComponent(title)}&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=1280`
  const j = await politeFetch(url).then((r) => r.json())
  const page = Object.values(j.query.pages)[0] as { imageinfo?: { thumburl: string; descriptionurl: string; extmetadata: Record<string, { value: string }> }[] }
  const i = page.imageinfo?.[0]
  if (!i) throw new Error(`Not found on Commons: ${title}`)
  return { src: i.thumburl, page: i.descriptionurl, artist: strip(i.extmetadata.Artist?.value) || 'Unknown', license: i.extmetadata.LicenseShortName?.value || 'See source' }
}

export type CommonsPhoto = { title: string; alt: string; caption: string; name: string; focal?: [number, number] }

/** Creates (or reuses, by filename) a media record for a Commons photo. Returns its id, or null on failure. */
export async function ensureCommonsMedia(payload: Payload, p: CommonsPhoto): Promise<number | null> {
  const filename = `photo-${p.name}.jpg`
  const existing = await payload.find({ collection: 'media', where: { filename: { like: `photo-${p.name}` } }, limit: 1, overrideAccess: true })
  if (existing.docs[0]) return existing.docs[0].id
  try {
    const meta = await commonsInfo(p.title)
    const data = await gradePhoto(Buffer.from((await (await politeFetch(meta.src)).arrayBuffer()) as ArrayBuffer))
    const doc = await payload.create({
      collection: 'media',
      overrideAccess: true,
      context: { disableRevalidate: true },
      data: {
        alt: p.alt,
        caption: p.caption,
        credit: `${meta.artist} · ${meta.license} · Wikimedia Commons`,
        sourceUrl: meta.page,
        isPlaceholder: true,
        graded: true,
        focalX: p.focal?.[0] ?? 50,
        focalY: p.focal?.[1] ?? 50,
      },
      file: { data, mimetype: 'image/jpeg', name: filename, size: data.length },
    })
    payload.logger.info(`[photos] + ${filename}`)
    return doc.id
  } catch (err) {
    payload.logger.warn(`[photos] could not import ${p.title}: ${(err as Error).message}`)
    return null
  }
}
