import Link from 'next/link'
import { getPayload } from 'payload'
import config from '@payload-config'
import { toolSections } from '../../tools/navigation'
import { guideCollectionPath, guideHref, practicalGuides } from '../../tools/practical-guides'
import { publishedTools } from '../../tools/public-catalog'

import { availableLanguages } from '../../tools/available-languages'
import { catalogHref, homeHref, pageAlternates, siteUrl, toolHref } from '../../tools/routes'
import { seoMetadata } from '../../tools/seo-metadata'
import { getSeoPage } from '../../tools/seo-page-data'
import { contactEmail, siteDescription } from '../../tools/site-identity'
import type { SiteLanguage } from '../../tools/site-languages'
import { translate } from '../../tools/translate'
import { CatalogCard } from './CatalogCard'
import { CatalogIcon } from './CatalogIcon'
import { WebMcpCatalog } from './WebMcpCatalog'
import './home-design.css'

export async function homeMetadata(language: SiteLanguage) {
  const [seo, languages] = await Promise.all([getSeoPage('home', language), availableLanguages()])
  const available = languages
    .filter((entry) => entry.id === undefined || Object.keys(entry.translations ?? {}).length > 0)
    .map((entry) => entry.code)
  return seoMetadata({
    title: seo.seoTitle, description: seo.metaDescription, path: homeHref(language.code),
    alternates: pageAlternates(language.code, available), canonicalPath: seo.canonicalPath,
    socialTitle: seo.socialTitle, socialDescription: seo.socialDescription,
    socialImagePath: seo.socialImagePath, index: seo.index && available.includes(language.code),
  })
}

export async function HomePage({ language }: { language: SiteLanguage }) {
  const [tools, seo, homeSettings] = await Promise.all([
    publishedTools(language),
    getSeoPage('home', language),
    getPayload({ config }).then((payload) => payload.findGlobal({ slug: 'home-settings', overrideAccess: true })),
  ])
  const t = (message: string) => translate(language.code, message, undefined, language.translations)
  const homeUrl = new URL(homeHref(language.code), siteUrl).href
  const organizationId = new URL('/#organization', siteUrl).href
  const websiteId = new URL('/#website', siteUrl).href
  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization', '@id': organizationId, name: 'GamerToolLab', url: siteUrl.href,
        description: siteDescription,
        logo: new URL('/branding/gamertoollab-color-logo.webp', siteUrl).href,
        email: contactEmail,
        contactPoint: { '@type': 'ContactPoint', contactType: 'customer support', email: contactEmail },
      },
      { '@type': 'WebSite', '@id': websiteId, name: 'GamerToolLab', url: siteUrl.href,
        description: siteDescription, publisher: { '@id': organizationId } },
      { '@type': 'WebPage', '@id': `${homeUrl}#webpage`, url: homeUrl, name: seo.seoTitle,
        description: seo.metaDescription, isPartOf: { '@id': websiteId }, about: { '@id': organizationId },
        mainEntity: { '@id': `${homeUrl}#tools` } },
      { '@type': 'ItemList', '@id': `${homeUrl}#tools`, name: t('Les outils'),
        itemListElement: tools.map((tool, index) => ({
          '@type': 'ListItem', position: index + 1,
          item: { '@type': 'SoftwareApplication', name: tool.title, description: tool.description,
            url: new URL(toolHref(tool, language.code), siteUrl).href,
            applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any' },
        })) },
    ],
  }
  const discovery = toolSections.flatMap((section) => {
    const tool = tools.find((entry) => entry.category === section.title)
    return tool ? [{ section, tool }] : []
  })

  return (
    <main className="shell home-design">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }} />
      <WebMcpCatalog tools={tools.map((tool) => ({
        title: tool.title, description: tool.description,
        url: new URL(toolHref(tool, language.code), siteUrl).href,
      }))} />
      <header className="home-hero">
        <h1>{seo.heading}</h1>
      </header>
      {discovery.length > 0 && <section className="discovery" aria-labelledby="discovery-title">
        <div className="discovery-heading">
          <h2 className="discovery-title" id="discovery-title">{t('À découvrir')}</h2>
          <a href="#outils">{t('Tous les outils')} <span aria-hidden="true">↘</span></a>
        </div>
        <div className="discovery-grid">
          {discovery.map(({ section, tool }) => <div className={`discovery-group discovery-group--${section.id} category-${section.id}`} key={section.id}>
            <Link className="discovery-category" href={catalogHref(language.code, section.id)}>
              <span className="discovery-group-icon" aria-hidden="true"><CatalogIcon name={section.id} size={18} /></span>{t(section.title)}
            </Link>
            <Link className="discovery-tool" href={toolHref(tool, language.code)}>
              <span className="discovery-tool-icon" aria-hidden="true"><CatalogIcon name={tool.slug} kind="tool" size={18} /></span>
              <span><strong>{tool.title}</strong><small>{tool.description}</small></span><span className="discovery-arrow" aria-hidden="true">↗</span>
            </Link>
          </div>)}
        </div>
      </section>}
      {language.code === 'fr' && homeSettings.showPracticalGuides !== false && (
        <section className="home-guide-box" aria-labelledby="home-guides-title">
          <div className="home-guide-box__heading">
            <div>
              <h2 id="home-guides-title">Guides pratiques</h2>
              <p>Un problème concret, un guide et un outil pour le résoudre.</p>
            </div>
            <Link href={guideCollectionPath}>Tous les guides <span aria-hidden="true">→</span></Link>
          </div>
          <ul className="home-guide-box__list">
            {practicalGuides.map((guide) => (
              <li key={guide.slug}>
                <Link href={guideHref(guide.slug)}>
                  <span className="home-guide-box__icon" aria-hidden="true">
                    <CatalogIcon name={guide.toolSlug} kind="tool" size={18} />
                  </span>
                  <span>{guide.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section id="outils" className="catalog">
        <div className="home-catalog-heading"><h2>{t('Catalogue')}</h2></div>
        {tools.length === 0 && <p>{t("Aucun outil publié pour le moment.")}</p>}
        {toolSections.map(({ id, title }) => {
          const entries = tools.filter((tool) => tool.category === title)
          if (entries.length === 0) return null

          return (
            <section id={id} key={id} className={`catalog-section category-${id}`} aria-labelledby={`${id}-title`}>
              <h3 id={`${id}-title`}><span className="section-mark" aria-hidden="true"><CatalogIcon name={id} /></span><Link href={catalogHref(language.code, id)}>{t(title)}</Link></h3>
              <div className="tool-grid">
                {entries.map((tool) => (
                  <CatalogCard key={tool.slug} tool={tool} language={language.code} openLabel={t('Ouvrir')} />
                ))}
              </div>
            </section>
          )
        })}
      </section>

      <section className="how-it-works" aria-labelledby="how-title">
        <h2 id="how-title">{t('Comment ça marche ?')}</h2>
        <ol>
          <li><h3>{t('Choisis un outil')}</h3><p>{t('Parcours les générateurs, les calculateurs ou les tests de performance selon ce que tu veux faire.')}</p></li>
          <li><h3>{t('Renseigne tes paramètres')}</h3><p>{t('Entre tes valeurs pour obtenir une estimation, crée un classement ou branche une manette pour la tester.')}</p></li>
          <li><h3>{t('Utilise ton résultat')}</h3><p>{t('Consulte le résultat, copie un texte ou exporte un classement selon l’outil. Tu peux commencer sans créer de compte.')}</p></li>
        </ol>
      </section>
    </main>
  )
}
