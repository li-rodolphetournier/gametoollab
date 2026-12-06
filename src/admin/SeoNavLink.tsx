'use client'

import { useAuth } from '@payloadcms/ui'

export function SeoNavLink() {
  const { user } = useAuth()
  if ((user as { role?: string } | null)?.role !== 'admin') return null

  return <a className="nav__link" href="/admin/seo">Analyse SEO</a>
}
