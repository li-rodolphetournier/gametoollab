import type { Metadata } from 'next'
import Link from 'next/link'
import { toolCatalog } from '../../../tools/catalog'
import { toolSections } from '../../../tools/navigation'
import { CatalogCard } from '../../(public)/CatalogCard'
import { CatalogIcon } from '../../(public)/CatalogIcon'

export const metadata: Metadata = {
  title: 'Aperçu du catalogue',
  robots: { index: false, follow: false },
}

export default function Page() {
  return (
    <main className="shell home-design listing-page">
      <header className="listing-hero">
        <p>GamerToolLab</p>
        <h1>Aperçu du catalogue</h1>
      </header>
      <nav className="catalog-preview-nav" aria-label="Catégories">
        {toolSections.map(({ id, title }) => (
          <Link key={id} className={`category-${id}`} href={`#${id}`}><CatalogIcon name={id} size={17} />{title}</Link>
        ))}
      </nav>
      {toolSections.map(({ id, title }) => {
        const tools = toolCatalog.filter((tool) => tool.category === title)
        if (!tools.length) return null
        return (
          <section className={`catalog-section category-${id}`} id={id} key={id}>
            <h2><span className="section-mark"><CatalogIcon name={id} /></span>{title}</h2>
            <div className="tool-grid">
              {tools.map((tool) => <CatalogCard key={tool.slug} tool={tool} language="fr" openLabel="Ouvrir" />)}
            </div>
          </section>
        )
      })}
    </main>
  )
}
