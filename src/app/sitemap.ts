import type { MetadataRoute } from 'next'
import config from '@payload-config'
import { getPayload } from 'payload'
import { informationHref, informationPages, type InformationPage } from '../tools/information'
import { publisherDetails, readyToIndex } from '../tools/publisher-details'
import { availableLanguages } from '../tools/available-languages'
import { catalogHref, homeHref, siteUrl, toolHref } from '../tools/routes'
import { publishedTools } from '../tools/public-catalog'
import { french } from '../tools/site-languages'
import { toolSections } from '../tools/navigation'
import { guideCollectionPath, guideHref, practicalGuides } from '../tools/practical-guides'
import { getSeoPage } from '../tools/seo-page-data'

export const dynamic = 'force-dynamic'
const codeUpdatedAt = new Date()

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const payload = await getPayload({ config })
  const [settings, available] = await Promise.all([
    payload.findGlobal({ slug: 'sitemap-settings', overrideAccess: true }),
    availableLanguages(),
  ])
  const tools = settings.includeToolPages !== false ? await publishedTools(french) : []
  const groups: Array<{ languages: Record<string, string>; lastModified: Date }> = tools
    .filter((tool) => tool.includeInSitemap && tool.robotsIndex)
    .map((tool) => ({
      languages: Object.fromEntries(available
        .filter(({ id }) => id === undefined || tool.translatedLanguageIds.includes(id))
        .map(({ code }) => [code, new URL(toolHref(tool, code), siteUrl).href])),
      lastModified: new Date(tool.updatedAt),
    }))

  if (settings.includeHomePages !== false) {
    const home = await Promise.all(available.map(async (language) => ({
      language, seo: await getSeoPage('home', language),
    })))
    const indexedHome = home.filter(({ language, seo }) => seo.index && seo.includeInSitemap &&
      (language.id === undefined || Object.keys(language.translations ?? {}).length > 0))
    if (indexedHome.length) groups.unshift({
      languages: Object.fromEntries(indexedHome
        .map(({ language }) => [language.code, new URL(homeHref(language.code), siteUrl).href])),
      lastModified: new Date(Math.max(codeUpdatedAt.getTime(), ...indexedHome.map(({ seo }) =>
        seo.updatedAt ? new Date(seo.updatedAt).getTime() : 0))),
    })
  }

  if (settings.includeToolPages !== false && tools.length > 0) {
    for (const key of ['catalog', ...toolSections.map(({ id }) => id)] as const) {
      if (key !== 'catalog' && !tools.some((tool) => tool.category === toolSections.find(({ id }) => id === key)?.title)) continue
      const languages = await Promise.all(available.map(async (language) => ({
        language, seo: await getSeoPage(key, language),
      })))
      const indexed = languages.filter(({ seo }) => seo.index && seo.includeInSitemap)
      if (indexed.length) groups.push({
        languages: Object.fromEntries(indexed
          .map(({ language }) => [language.code, new URL(catalogHref(language.code, key), siteUrl).href])),
        lastModified: new Date(Math.max(codeUpdatedAt.getTime(),
          ...indexed.map(({ seo }) => seo.updatedAt ? new Date(seo.updatedAt).getTime() : 0),
          ...tools.filter((tool) => key === 'catalog' || tool.category === toolSections.find(({ id }) => id === key)?.title)
            .map((tool) => new Date(tool.updatedAt).getTime()))),
      })
    }
  }

  if (settings.includeInformationPages !== false) {
    const details = await publisherDetails('fr')
    const pages = Object.keys(informationPages) as InformationPage[]
    for (const page of pages.filter((entry) => readyToIndex(entry, details))) {
      groups.push({
        languages: {
          fr: new URL(informationHref(page, 'fr'), siteUrl).href,
          en: new URL(informationHref(page, 'en'), siteUrl).href,
        },
        lastModified: new Date(Math.max(codeUpdatedAt.getTime(), details?.updatedAt ? new Date(details.updatedAt).getTime() : 0)),
      })
    }
  }

  const entries = groups.flatMap(({ languages, lastModified }) => Object.values(languages)
    .map((url) => ({ url, lastModified, alternates: { languages } })))
  const guides = settings.includeToolPages !== false ? [
    { url: new URL(guideCollectionPath, siteUrl).href },
    ...practicalGuides.map(({ slug, checkedAt }) => ({
      url: new URL(guideHref(slug), siteUrl).href, lastModified: new Date(checkedAt),
    })),
  ] : []
  const translated = await payload.find({
    collection: 'guide-translations', overrideAccess: true, pagination: false, depth: 0,
    where: { and: [{ status: { equals: 'published' } }, { robotsIndex: { equals: true } }, { includeInSitemap: { equals: true } }] },
  })
  const translatedGuides = translated.docs.map((guide) => ({
    url: new URL(`/en/guides/${guide.translatedSlug}`, siteUrl).href,
    lastModified: new Date(guide.updatedAt),
    alternates: { languages: {
      fr: new URL(guideHref(guide.sourceSlug), siteUrl).href,
      en: new URL(`/en/guides/${guide.translatedSlug}`, siteUrl).href,
    } },
  }))
  return [...entries, ...guides, ...translatedGuides]
}
