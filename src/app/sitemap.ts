import type { MetadataRoute } from 'next'
import config from '@payload-config'
import { getPayload } from 'payload'
import { homeHref, siteUrl, toolHref } from '../tools/routes'
import { publishedTools } from '../tools/public-catalog'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const payload = await getPayload({ config })
  const settings = await payload.findGlobal({ slug: 'sitemap-settings', overrideAccess: true })
  const tools = settings.includeToolPages !== false ? await publishedTools('fr') : []
  const pages = tools
    .filter((tool) => tool.includeInSitemap)
    .map((tool) => ({ fr: toolHref(tool, 'fr'), en: toolHref(tool, 'en') }))

  if (settings.includeHomePages !== false) {
    pages.unshift({ fr: homeHref('fr'), en: homeHref('en') })
  }

  return pages.flatMap(({ fr, en }) => {
    const languages = { fr: new URL(fr, siteUrl).href, en: new URL(en, siteUrl).href }
    return Object.values(languages).map((url) => ({ url, alternates: { languages } }))
  })
}
