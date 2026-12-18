import config from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'

export const englishGuideFor = cache(async (sourceSlug: string) => {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'guide-translations', overrideAccess: true, depth: 0, limit: 1,
    where: { and: [
      { sourceSlug: { equals: sourceSlug } },
      { language: { equals: 'en' } },
      { status: { equals: 'published' } },
    ] },
  })
  return docs[0]
})
