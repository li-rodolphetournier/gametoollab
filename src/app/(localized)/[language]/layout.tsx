import type { ReactNode } from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getSiteLanguage } from '../../../tools/available-languages'
import { siteUrl } from '../../../tools/routes'
import { PublicShell } from '../../(public)/PublicShell'

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: { default: 'GamerToolLab', template: '%s | GamerToolLab' },
}

export default async function Layout({ children, params }: {
  children: ReactNode; params: Promise<{ language: string }>
}) {
  const { language: code } = await params
  const language = code === 'fr' ? undefined : await getSiteLanguage(code)
  if (!language) notFound()
  return <PublicShell language={language}>{children}</PublicShell>
}
