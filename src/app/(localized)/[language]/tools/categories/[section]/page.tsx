import { notFound } from 'next/navigation'
import { getSiteLanguage } from '../../../../../../tools/available-languages'
import { ListingPage, listingMetadata } from '../../../../../(public)/ListingPage'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ language: string; section: string }> }

async function routeFor({ params }: Props) {
  const { language: code, section } = await params
  const language = code === 'fr' ? undefined : await getSiteLanguage(code)
  if (!language) notFound()
  return { language, section }
}

export async function generateMetadata(props: Props) {
  const { language, section } = await routeFor(props)
  return listingMetadata(language, section)
}

export default async function Page(props: Props) {
  const { language, section } = await routeFor(props)
  return <ListingPage language={language} sectionId={section} />
}
