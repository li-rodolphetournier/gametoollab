import { notFound } from 'next/navigation'
import { getSiteLanguage } from '../../../../tools/available-languages'
import { informationPages, type InformationPage as PageKey } from '../../../../tools/information'
import { InformationPage, informationMetadata } from '../../../(public)/InformationPage'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ language: string; info: string }> }

async function routeFor({ params }: Props) {
  const { language: code, info } = await params
  const page = (Object.keys(informationPages) as PageKey[]).find((key) => informationPages[key].en === info)
  const language = code === 'fr' ? undefined : await getSiteLanguage(code)
  if (!page || !language) notFound()
  return { page, language }
}

export async function generateMetadata(props: Props) {
  const { page, language } = await routeFor(props)
  return informationMetadata(page, language)
}

export default async function Page(props: Props) {
  const { page, language } = await routeFor(props)
  return <InformationPage page={page} language={language} />
}
