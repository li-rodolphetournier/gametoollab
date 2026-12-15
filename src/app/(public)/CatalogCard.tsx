import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { toolHref } from '../../tools/routes'
import type { SiteLanguage } from '../../tools/site-languages'
import { toolSections } from '../../tools/navigation'
import { CatalogIcon } from './CatalogIcon'

export function CatalogCard({ tool, language, openLabel }: {
  tool: { slug: string; englishSlug: string; title: string; description: string; category: string }
  language: SiteLanguage['code']
  openLabel: string
}) {
  const categoryId = toolSections.find((section) => section.title === tool.category)?.id
  return (
    <Link className={`catalog-card${categoryId ? ` category-${categoryId}` : ''}`} href={toolHref(tool, language)}>
      <span className="catalog-icon"><CatalogIcon name={tool.slug} kind="tool" /></span>
      <span className="catalog-card-content">
        <strong>{tool.title}</strong>
        <span className="catalog-card-description">{tool.description}</span>
      </span>
      <span className="catalog-card-footer" aria-hidden="true">
        <span>{openLabel}</span><ArrowRight size={17} />
      </span>
    </Link>
  )
}
