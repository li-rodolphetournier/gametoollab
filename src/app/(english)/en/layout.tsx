import type { ReactNode } from 'react'
import type { Metadata } from 'next'
import { siteUrl } from '../../../tools/routes'
import { PublicShell } from '../../(public)/PublicShell'

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: { default: 'GameToolLab', template: '%s | GameToolLab' },
  description: 'Practical tools for gamers.',
}

export default function Layout({ children }: { children: ReactNode }) {
  return <PublicShell language="en">{children}</PublicShell>
}
