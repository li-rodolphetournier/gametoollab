import config from '@payload-config'
import { getPayload } from 'payload'
import { toolCatalog } from './catalog'

export async function publishedTools() {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'tools',
    locale: 'fr',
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
    return doc ? [{ ...tool, title: doc.title, description: doc.description ?? tool.description }] : []
  })
}
