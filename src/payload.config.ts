import { postgresAdapter } from '@payloadcms/db-postgres'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'node:url'
import { Users } from './collections/Users'
import { Tools } from './collections/Tools'

const secret = process.env.PAYLOAD_SECRET
const connectionString = process.env.DATABASE_URI

if (!secret || secret.length < 32 || !connectionString) {
  throw new Error('Provide DATABASE_URI and a PAYLOAD_SECRET of at least 32 characters.')
}

export default buildConfig({
  secret,
  db: postgresAdapter({ pool: { connectionString } }),
  admin: {
    user: Users.slug,
    importMap: { baseDir: fileURLToPath(new URL('.', import.meta.url)) },
  },
  collections: [Users, Tools],
  localization: {
    locales: ['fr', 'en'],
    defaultLocale: 'fr',
    fallback: false,
  },
  graphQL: { disable: true },
  typescript: { outputFile: fileURLToPath(new URL('../payload-types.ts', import.meta.url)) },
})
