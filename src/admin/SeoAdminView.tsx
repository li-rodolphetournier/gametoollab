import type { AdminViewServerProps } from 'payload'
import { Gutter } from '@payloadcms/ui'
import { notFound } from 'next/navigation'
import { SeoWorkspace } from '../tools/SeoWorkspace'
import './seo.css'

export function SeoAdminView({ initPageResult }: AdminViewServerProps) {
  if (initPageResult.req.user?.role !== 'admin') notFound()

  const live = Boolean(process.env.DATAFORSEO_LOGIN && process.env.DATAFORSEO_PASSWORD)
  return (
    <Gutter>
      <main className="seo-admin">
        <h1>Analyse SEO</h1>
        <p>Recherche de mots-clés, résultats Google, backlinks et audit HTML.</p>
        <SeoWorkspace live={live} />
      </main>
    </Gutter>
  )
}
