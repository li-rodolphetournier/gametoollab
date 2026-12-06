import type { MetadataRoute } from 'next'
import { homeHref, siteUrl, toolHref } from '../tools/routes'
import { publishedTools } from '../tools/public-catalog'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const tools = await publishedTools('fr')
  const pages = [
    { fr: homeHref('fr'), en: homeHref('en') },
    ...tools.map((tool) => ({ fr: toolHref(tool, 'fr'), en: toolHref(tool, 'en') })),
  ]
  return pages.flatMap(({ fr, en }) => {
    const languages = { fr: new URL(fr, siteUrl).href, en: new URL(en, siteUrl).href }
    return Object.values(languages).map((url) => ({ url, alternates: { languages } }))
  })
}
