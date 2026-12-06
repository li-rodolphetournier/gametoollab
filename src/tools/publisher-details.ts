import config from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'
import type { InformationPage } from './information'

export const publisherDetails = cache(async (language: string) => {
  const payload = await getPayload({ config })
  const record = await payload.findGlobal({
    slug: 'publisher-details',
    locale: language === 'fr' ? 'fr' : 'en',
    fallbackLocale: false,
    overrideAccess: true,
  })
  return record.confirmed ? record : null
})

export function readyToIndex(page: InformationPage, details: Awaited<ReturnType<typeof publisherDetails>>) {
  if (!details) return false
  switch (page) {
    case 'contact':
      return Boolean(details.contactEmail && details.publisherAddress)
    case 'legal':
      return Boolean(details.publisherName && details.legalForm && details.publisherAddress && details.contactEmail
        && details.publisherPhone && details.publicationDirector && details.hostingName && details.hostingAddress && details.hostingPhone)
    case 'privacy':
      return Boolean(details.publisherName && details.contactEmail && details.hostingName
        && typeof details.contactRetentionDays === 'number' && typeof details.logRetentionDays === 'number')
  }
}
