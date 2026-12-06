import type { MetadataRoute } from 'next'
import config from '@payload-config'
import { getPayload } from 'payload'
import { availableLanguages } from '../tools/available-languages'
import { homeHref, siteUrl, toolHref } from '../tools/routes'
import { publishedTools } from '../tools/public-catalog'
import { french } from '../tools/site-languages'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const payload = await getPayload({ config })
  const [settings, available] = await Promise.all([
    payload.findGlobal({ slug: 'sitemap-settings', overrideAccess: true }),
    availableLanguages(),
  ])
  const tools = settings.includeToolPages !== false ? await publishedTools(french) : []
  const groups = tools.filter((tool) => tool.includeInSitemap).map((tool) =>
    Object.fromEntries(available
      .filter(({ id }) => id === undefined || tool.translatedLanguageIds.includes(id))
      .map(({ code }) => [code, new URL(toolHref(tool, code), siteUrl).href])),
  )

  if (settings.includeHomePages !== false) {
    groups.unshift(Object.fromEntries(available
      .filter(({ id, translations }) => id === undefined || Object.keys(translations ?? {}).length > 0)
      .map(({ code }) => [code, new URL(homeHref(code), siteUrl).href])))
  }

  return groups.flatMap((languages) => Object.values(languages).map((url) => ({ url, alternates: { languages } })))
}
