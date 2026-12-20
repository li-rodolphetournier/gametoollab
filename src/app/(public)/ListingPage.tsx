import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { availableLanguages } from '../../tools/available-languages'
import { toolSections } from '../../tools/navigation'
import { publishedTools } from '../../tools/public-catalog'
import { getSeoPage } from '../../tools/seo-page-data'
import { seoMetadata } from '../../tools/seo-metadata'
import { catalogHref, homeHref, listingAlternates } from '../../tools/routes'
import { type SeoPageKey } from '../../tools/seo-page-defaults'
import type { SiteLanguage } from '../../tools/site-languages'
import { translate } from '../../tools/translate'
import { CatalogCard } from './CatalogCard'
import { CatalogIcon } from './CatalogIcon'
import { CategoryEditorialGuide } from './EditorialGuide'
import './home-design.css'
import './listing-design.css'

function sectionFor(id: string) {
  return toolSections.find((section) => section.id === id)
}

async function availableForListing(key: SeoPageKey) {
  const languages = await availableLanguages()
  const indexable = await Promise.all(languages.map(async (language) => ({
    code: language.code,
    index: (await getSeoPage(key, language)).index,
  })))
  return indexable.filter(({ index }) => index).map(({ code }) => code)
}

export async function listingMetadata(language: SiteLanguage, sectionId?: string): Promise<Metadata> {
  const section = sectionId ? sectionFor(sectionId) : undefined
  if (sectionId && !section) notFound()
  const key: SeoPageKey = section?.id || 'catalog'
  const tools = await publishedTools(language)
  if (!tools.some((tool) => !section || tool.category === section.title)) notFound()
  const seo = await getSeoPage(key, language)
  const available = await availableForListing(key)
  return seoMetadata({
    title: seo.seoTitle, description: seo.metaDescription,
    path: catalogHref(language.code, key), alternates: listingAlternates(language.code, available, key),
    canonicalPath: seo.canonicalPath, socialTitle: seo.socialTitle,
    socialDescription: seo.socialDescription, socialImagePath: seo.socialImagePath,
    index: seo.index,
  })
}

export async function ListingPage({ language, sectionId }: { language: SiteLanguage; sectionId?: string }) {
  const section = sectionId ? sectionFor(sectionId) : undefined
  if (sectionId && !section) notFound()
  const key: SeoPageKey = section?.id || 'catalog'
  const tools = await publishedTools(language)
  const entries = section ? tools.filter((tool) => tool.category === section.title) : tools
  if (entries.length === 0) notFound()
  const seo = await getSeoPage(key, language)
  const t = (message: string) => translate(language.code, message, undefined, language.translations)

  return (
    <main className="shell listing-page home-design">
      <nav className="listing-breadcrumb" aria-label={t('Navigation principale')}>
        <Link href={homeHref(language.code)}>{t('Accueil')}</Link>
        <span aria-hidden="true"> / </span>
        {section ? <Link href={catalogHref(language.code)}>{t('Tous les outils')}</Link> : <span>{t('Tous les outils')}</span>}
      </nav>
      <header className="listing-hero">
        <h1>{seo.heading}</h1>
        <p className="tool-intro">{seo.intro || seo.metaDescription}</p>
      </header>
      {(section ? [section] : toolSections).map(({ id, title }) => {
        const categoryTools = entries.filter((tool) => tool.category === title)
        if (categoryTools.length === 0) return null
        return (
          <section className={`catalog-section category-${id}`} key={id} aria-labelledby={`${id}-title`}>
            <h2 id={`${id}-title`}>
              <span className="section-mark" aria-hidden="true"><CatalogIcon name={id} /></span>
              {section ? t(title) : <Link href={catalogHref(language.code, id)}>{t(title)}</Link>}
            </h2>
            <div className="tool-grid">
              {categoryTools.map((tool) => (
                <CatalogCard key={tool.slug} tool={tool} language={language.code} openLabel={t('Ouvrir')} />
              ))}
            </div>
          </section>
        )
      })}
      {section && <CategoryEditorialGuide section={section.id} language={language.code} slugs={entries.map((tool) => tool.slug)} />}
    </main>
  )
}
