import { postgresAdapter } from '@payloadcms/db-postgres'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Categories, Moods } from './collections/Taxonomies'
import { Destinations } from './collections/Destinations'
import { Enquiries } from './collections/Enquiries'
import { Experiences } from './collections/Experiences'
import { FaqCategories, Faqs } from './collections/Faqs'
import { Media } from './collections/Media'
import { Engagements, Moments, Partners, Practitioners, Press } from './collections/StoryCollections'
import { Users } from './collections/Users'
import { HomePage, OurStory, PageCopy, SiteSettings } from './globals'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const databaseUrl = process.env.DATABASE_URL || 'file:./experia.db'
const usePostgres = /^postgres(ql)?:\/\//.test(databaseUrl)

if (!process.env.PAYLOAD_SECRET && process.env.NODE_ENV === 'production') {
  throw new Error('PAYLOAD_SECRET must be set in production.')
}

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SITE_URL || '',
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: {
      titleSuffix: ' · Experia Content Studio',
      description: 'Experia Content Studio',
    },
    components: {
      graphics: {
        Logo: '@/components/admin/StudioLogo#StudioLogo',
        Icon: '@/components/admin/StudioLogo#StudioIcon',
      },
      beforeDashboard: ['@/components/admin/StudioDashboard#StudioDashboard'],
    },
  },
  collections: [
    Experiences,
    Destinations,
    Media,
    Categories,
    Moods,
    Faqs,
    FaqCategories,
    Practitioners,
    Engagements,
    Partners,
    Press,
    Moments,
    Enquiries,
    Users,
  ],
  globals: [HomePage, OurStory, PageCopy, SiteSettings],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || 'dev-only-secret-change-me',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: usePostgres
    ? postgresAdapter({ pool: { connectionString: databaseUrl } })
    : sqliteAdapter({ client: { url: databaseUrl } }),
  sharp,
  graphQL: { disable: false },
  upload: { limits: { fileSize: 50_000_000 } },
})
