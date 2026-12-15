import type { ReactNode } from 'react'
import '../(public)/styles.css'
import '../(public)/home-design.css'
import '../(public)/catalog-design.css'

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="fr" data-theme="dark"><body>{children}</body></html>
}
