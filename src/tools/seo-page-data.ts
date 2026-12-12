import config from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'
import { seoPageDefaults, type SeoPageKey } from './seo-page-defaults'
import { translationId, type SiteLanguage } from './site-languages'

export const getSeoPage = cache(async (key: SeoPageKey, language: SiteLanguage) => {
  const defaults = seoPageDefaults.find((page) => page.key === key)!
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'seo-pages', where: { key: { equals: key } }, limit: 1, depth: 0,
    locale: language.code === 'fr' ? 'fr' : 'en', fallbackLocale: false, overrideAccess: true,
  })
  const doc = docs[0]
  const translated = language.id === undefined ? undefined : doc?.additionalTranslations?.find((item) => translationId(item.language) === language.id)
  const fallback = language.code === 'fr' ? defaults.fr : defaults.en
  const copy = translated ?? (language.id === undefined ? doc : undefined)
  const localized = language.id === undefined || Boolean(translated?.heading && translated?.seoTitle && translated?.metaDescription)

  return {
    updatedAt: doc?.updatedAt,
    heading: copy?.heading?.trim() || fallback.heading,
    intro: copy?.intro?.trim() || fallback.intro,
    seoTitle: copy?.seoTitle?.trim() || fallback.seoTitle,
    metaDescription: copy?.metaDescription?.trim() || fallback.metaDescription,
    socialTitle: copy?.socialTitle,
    socialDescription: copy?.socialDescription,
    socialImagePath: copy?.socialImagePath,
    canonicalPath: copy?.canonicalPath,
    focusKeyphrase: doc?.focusKeyphrase,
    index: doc?.robotsIndex !== false && localized,
    includeInSitemap: doc?.includeInSitemap !== false,
  }
})
