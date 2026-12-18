import { postgresAdapter } from '@payloadcms/db-postgres'
import { buildConfig } from 'payload'
import { resolve } from 'node:path'
import { Users } from './collections/Users'
import { SiteLanguages } from './collections/SiteLanguages'
import { Tools } from './collections/Tools'
import { SeoPages } from './collections/SeoPages'
import { GuideTranslations } from './collections/GuideTranslations'
import { PublisherDetails } from './globals/PublisherDetails'
import { SitemapSettings } from './globals/SitemapSettings'
import { HomeSettings } from './globals/HomeSettings'

const secret = process.env.PAYLOAD_SECRET
const connectionString = process.env.DATABASE_URI

if (!secret || secret.length < 32 || !connectionString) {
  throw new Error('Provide DATABASE_URI and a PAYLOAD_SECRET of at least 32 characters.')
}

export default buildConfig({
  secret,
  db: postgresAdapter({ pool: { connectionString }, push: process.env.NODE_ENV !== 'production' }),
  admin: {
    user: Users.slug,
    meta: {
      icons: [{ rel: 'icon', url: '/favicon.ico', type: 'image/x-icon' }],
    },
    importMap: { baseDir: resolve('src') },
    components: {
      graphics: { Logo: '/admin/LoginLogo#LoginLogo' },
      beforeNavLinks: ['/admin/SeoNavLink#SeoNavLink'],
      views: { seo: { Component: '/admin/SeoAdminView#SeoAdminView', path: '/seo' } },
    },
  },
  collections: [Users, Tools, SiteLanguages, SeoPages, GuideTranslations],
  globals: [SitemapSettings, PublisherDetails, HomeSettings],
  localization: {
    locales: ['fr', 'en'],
    defaultLocale: 'fr',
    fallback: false,
  },
  graphQL: { disable: true },
  typescript: { outputFile: resolve('payload-types.ts') },
})
