import { notFound } from 'next/navigation'
import { getSiteLanguage } from '../../../tools/available-languages'
import { translate } from '../../../tools/translate'
import { HomePage, homeMetadata } from '../../(public)/HomePage'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ language: string }> }

async function languageFor({ params }: Props) {
  const { language: code } = await params
  const language = code === 'fr' ? undefined : await getSiteLanguage(code)
  if (!language) notFound()
  return language
}

export async function generateMetadata(props: Props) {
  const language = await languageFor(props)
  return {
    ...await homeMetadata(language),
    description: translate(language.code, 'La boîte à outils des joueurs.', undefined, language.translations),
  }
}

export default async function Page(props: Props) {
  return <HomePage language={await languageFor(props)} />
}
