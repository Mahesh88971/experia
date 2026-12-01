/**
 * Applies the Experia colour grade to every imported photo that hasn't had it yet.
 *
 *   npm run seed:grade
 *
 * Only touches stand-in photos imported from Wikimedia Commons (they carry a source link).
 * Photos the team uploads themselves are never altered.
 */
import fs from 'fs'
import path from 'path'
import { getPayload } from 'payload'
import config from '../payload.config'
import { gradePhoto } from './commons'

const payload = await getPayload({ config })
const res = await payload.find({
  collection: 'media',
  where: { and: [{ sourceUrl: { exists: true } }, { graded: { not_equals: true } }] },
  limit: 500,
  depth: 0,
  overrideAccess: true,
})
let n = 0
for (const m of res.docs) {
  if (!m.filename) continue
  const file = path.resolve(process.cwd(), 'media', m.filename)
  if (!fs.existsSync(file)) continue
  const data = await gradePhoto(fs.readFileSync(file))
  await payload.update({
    collection: 'media',
    id: m.id,
    overrideAccess: true,
    context: { disableRevalidate: true },
    data: { graded: true, focalX: m.focalX, focalY: m.focalY },
    file: { data, mimetype: 'image/jpeg', name: m.filename, size: data.length },
  })
  n++
  payload.logger.info(`[grade] ${n}/${res.docs.length} ${m.filename}`)
}
payload.logger.info(`[grade] Done ✔ (${n} photos graded)`)
process.exit(0)
