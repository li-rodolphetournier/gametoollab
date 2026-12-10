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
import { getSeoPage } from '../tools/seo-page-data'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const payload = await getPayload({ config })
  const [settings, available] = await Promise.all([
    payload.findGlobal({ slug: 'sitemap-settings', overrideAccess: true }),
    availableLanguages(),
  ])
  const tools = settings.includeToolPages !== false ? await publishedTools(french) : []
  const groups = tools.filter((tool) => tool.includeInSitemap && tool.robotsIndex).map((tool) =>
    Object.fromEntries(available
      .filter(({ id }) => id === undefined || tool.translatedLanguageIds.includes(id))
      .map(({ code }) => [code, new URL(toolHref(tool, code), siteUrl).href])),
  )

  if (settings.includeHomePages !== false) {
    const home = await Promise.all(available.map(async (language) => ({
      language, seo: await getSeoPage('home', language),
    })))
    groups.unshift(Object.fromEntries(home
      .filter(({ language, seo }) => seo.index && seo.includeInSitemap &&
        (language.id === undefined || Object.keys(language.translations ?? {}).length > 0))
      .map(({ language }) => [language.code, new URL(homeHref(language.code), siteUrl).href])))
  }

  if (settings.includeToolPages !== false && tools.length > 0) {
    for (const key of ['catalog', ...toolSections.map(({ id }) => id)] as const) {
      if (key !== 'catalog' && !tools.some((tool) => tool.category === toolSections.find(({ id }) => id === key)?.title)) continue
      const languages = await Promise.all(available.map(async (language) => ({
        language, seo: await getSeoPage(key, language),
      })))
      groups.push(Object.fromEntries(languages
        .filter(({ seo }) => seo.index && seo.includeInSitemap)
        .map(({ language }) => [language.code, new URL(catalogHref(language.code, key), siteUrl).href])))
    }
  }

  if (settings.includeInformationPages !== false) {
    const details = await publisherDetails('fr')
    const pages = Object.keys(informationPages) as InformationPage[]
    for (const page of pages.filter((entry) => readyToIndex(entry, details))) {
      groups.push({
        fr: new URL(informationHref(page, 'fr'), siteUrl).href,
        en: new URL(informationHref(page, 'en'), siteUrl).href,
      })
    }
  }

  return groups.flatMap((languages) => Object.values(languages).map((url) => ({ url, alternates: { languages } })))
}
