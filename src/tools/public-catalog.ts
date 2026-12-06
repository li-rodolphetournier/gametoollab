import config from '@payload-config'
import { getPayload } from 'payload'
import { toolCatalog } from './catalog'
import type { Language } from './translate'

export async function publishedTools(language: Language) {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'tools',
    locale: language,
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
    return [{
      ...tool,
      includeInSitemap: doc.includeInSitemap !== false,
      title: doc.title || (language === 'en' ? tool.englishTitle : tool.title),
      description: doc.description ?? (language === 'en' ? tool.englishDescription : tool.description),
    }]
  })
}
