import Link from 'next/link'
import { toolSections } from '../../tools/navigation'
import { publishedTools } from '../../tools/public-catalog'

import { availableLanguages } from '../../tools/available-languages'
import { catalogHref, homeHref, pageAlternates, siteUrl, toolHref } from '../../tools/routes'
import { seoMetadata } from '../../tools/seo-metadata'
import { getSeoPage } from '../../tools/seo-page-data'
import { contactEmail, siteDescription } from '../../tools/site-identity'
import type { SiteLanguage } from '../../tools/site-languages'
import { translate } from '../../tools/translate'
import { WebMcpCatalog } from './WebMcpCatalog'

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
  const [tools, seo] = await Promise.all([publishedTools(language), getSeoPage('home', language)])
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

  return (
    <main className="shell">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }} />
      <WebMcpCatalog tools={tools.map((tool) => ({
        title: tool.title, description: tool.description,
        url: new URL(toolHref(tool, language.code), siteUrl).href,
      }))} />
      <h1>{seo.heading}</h1>
      <section id="outils" className="catalog">
        {/* <h2>{t("Les outils")}</h2> */}
        {tools.length === 0 && <p>{t("Aucun outil publié pour le moment.")}</p>}
        {toolSections.map(({ id, title }) => {
          const entries = tools.filter((tool) => tool.category === title)
          if (entries.length === 0) return null

          return (
            <section id={id} key={id} className="catalog-section" aria-labelledby={`${id}-title`}>
              <h3 id={`${id}-title`}><Link href={catalogHref(language.code, id)}>{t(title)}</Link></h3>
              <div className="tool-grid">
                {entries.map((tool) => (
                  <Link className="tool-card" key={tool.slug} href={toolHref(tool, language.code)}>
                    <h4>{tool.title}</h4>
                    <p>{tool.description}</p>
                    <span className="feature-link">{t("Ouvrir")} <span aria-hidden>↗</span></span>
                  </Link>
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
