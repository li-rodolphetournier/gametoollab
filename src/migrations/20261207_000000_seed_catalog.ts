import type { MigrateUpArgs } from '@payloadcms/db-postgres'
import { toolCatalog } from '../tools/catalog'

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  for (const tool of toolCatalog) {
    const { totalDocs } = await payload.count({
      collection: 'tools',
      where: { slug: { equals: tool.slug } },
      req,
    })

    if (totalDocs > 0) continue

    const created = await payload.create({
      collection: 'tools',
      locale: 'fr',
      req,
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
      req,
      data: {
        title: tool.englishTitle,
        description: tool.englishDescription,
      },
    })
  }
}

// Keep editorial records if this migration is rolled back.
export async function down(): Promise<void> {}
