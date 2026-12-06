import { notFound } from 'next/navigation'
import { getSiteLanguage } from '../../../../../tools/available-languages'
import { ToolPage, toolMetadata } from '../../../../(public)/ToolPage'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ language: string; slug: string }> }

async function routeFor({ params }: Props) {
  const { language: code, slug } = await params
  const language = code === 'fr' ? undefined : await getSiteLanguage(code)
  if (!language) notFound()
  return { slug, language }
}

export async function generateMetadata(props: Props) {
  const { slug, language } = await routeFor(props)
  return toolMetadata(slug, language)
}

export default async function Page(props: Props) {
  const { slug, language } = await routeFor(props)
  return <ToolPage slug={slug} language={language} />
}
