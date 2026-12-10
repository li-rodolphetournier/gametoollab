import type { ReactNode } from 'react'
import { PublicShell } from '../(public)/PublicShell'
import { french } from '../../tools/site-languages'

export default function Layout({ children }: { children: ReactNode }) {
  return <PublicShell language={french} headerVariant="classic">{children}</PublicShell>
}
