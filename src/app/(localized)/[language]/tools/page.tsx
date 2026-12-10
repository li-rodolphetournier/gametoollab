import { notFound } from 'next/navigation'
import { getSiteLanguage } from '../../../../tools/available-languages'
import { ListingPage, listingMetadata } from '../../../(public)/ListingPage'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ language: string }> }

async function languageFor({ params }: Props) {
  const { language: code } = await params
  const language = code === 'fr' ? undefined : await getSiteLanguage(code)
  if (!language) notFound()
  return language
}

export async function generateMetadata(props: Props) {
  return listingMetadata(await languageFor(props))
}

export default async function Page(props: Props) {
  return <ListingPage language={await languageFor(props)} />
}
