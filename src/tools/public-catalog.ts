import config from '@payload-config'
import { getPayload } from 'payload'
import { toolCatalog } from './catalog'
import { translationId, type SiteLanguage } from './site-languages'

export async function publishedTools(language: SiteLanguage) {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'tools',
    locale: language.code === 'fr' ? 'fr' : 'en',
    fallbackLocale: false,
    overrideAccess: false,
    depth: 0,
    limit: toolCatalog.length,
    where: {
      and: [
        { status: { equals: 'published' } },
        { slug: { in: toolCatalog.map((tool) => tool.slug) } },
      ],
    },
  })

  return toolCatalog.flatMap((tool) => {
    const doc = docs.find((entry) => entry.slug === tool.slug)
    if (!doc) return []
    const translations = (doc.additionalTranslations ?? []).filter(({ title, description }) => title?.trim() && description?.trim())
    const localized = language.id === undefined ? undefined : translations.find((entry) => translationId(entry.language) === language.id)
    return [{
      ...tool,
      includeInSitemap: doc.includeInSitemap !== false,
      robotsIndex: doc.robotsIndex !== false,
      translatedLanguageIds: translations.map((entry) => translationId(entry.language)),
      title: localized?.title || doc.title || (language.code === 'fr' ? tool.title : tool.englishTitle),
      description: localized?.description ?? doc.description ?? (language.code === 'fr' ? tool.description : tool.englishDescription),
      seoTitle: localized?.seoTitle || (language.id === undefined ? doc.seoTitle : undefined),
      metaDescription: localized?.metaDescription || (language.id === undefined ? doc.metaDescription : undefined),
      socialTitle: localized?.socialTitle || (language.id === undefined ? doc.socialTitle : undefined),
      socialDescription: localized?.socialDescription || (language.id === undefined ? doc.socialDescription : undefined),
      socialImagePath: localized?.socialImagePath || (language.id === undefined ? doc.socialImagePath : undefined),
      canonicalPath: language.id === undefined ? doc.canonicalPath : undefined,
    }]
  })
}
