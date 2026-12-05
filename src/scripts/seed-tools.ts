import { getPayload } from 'payload'
import config from '../payload.config'
import { toolCatalog } from '../tools/catalog'

const payload = await getPayload({ config })

try {
  for (const tool of toolCatalog) {
    const { totalDocs } = await payload.count({
      collection: 'tools',
      where: { slug: { equals: tool.slug } },
    })
    if (totalDocs > 0) continue

    const created = await payload.create({
      collection: 'tools',
      locale: 'fr',
      data: {
        slug: tool.slug,
        title: tool.title,
        description: tool.description,
        status: 'published',
      },
    })
    await payload.update({
      collection: 'tools',
      id: created.id,
      locale: 'en',
      data: { title: tool.englishTitle, description: tool.englishDescription },
    })
  }
  console.log('Catalogue initial disponible.')
} finally {
  await payload.db.destroy?.()
}
