import config from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'
import { english, french, type SiteLanguage } from './site-languages'

export const availableLanguages = cache(async (): Promise<SiteLanguage[]> => {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'site-languages',
    where: { enabled: { equals: true } },
    overrideAccess: false,
    pagination: false,
    depth: 0,
    sort: 'name',
  })

  const configured: SiteLanguage[] = docs.map((doc) => ({
    id: doc.id,
    code: doc.code,
    name: doc.name,
    direction: doc.direction === 'rtl' ? 'rtl' : 'ltr',
    translations: (doc.translations ?? {}) as Record<string, string>,
  }))

  return [french, english, ...configured]
})

export const getSiteLanguage = cache(async (code: string) => {
  if (code === 'fr') return french
  if (code === 'en') return english
  return (await availableLanguages()).find((language) => language.code === code)
})
