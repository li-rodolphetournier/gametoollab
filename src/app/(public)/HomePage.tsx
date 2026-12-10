import Link from 'next/link'
import { toolSections } from '../../tools/navigation'
import { publishedTools } from '../../tools/public-catalog'

import { catalogHref, homeHref, pageAlternates, toolHref } from '../../tools/routes'
import { translate } from '../../tools/translate'
import { availableLanguages } from '../../tools/available-languages'
import { getSeoPage } from '../../tools/seo-page-data'
import { seoMetadata } from '../../tools/seo-metadata'
import type { SiteLanguage } from '../../tools/site-languages'

export async function homeMetadata(language: SiteLanguage) {
  const seo = await getSeoPage('home', language)
  const available = (await availableLanguages())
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
  const tools = await publishedTools(language)
  const seo = await getSeoPage('home', language)
  const t = (message: string) => translate(language.code, message, undefined, language.translations)
  const featured = tools[0]

  return (
    <main className="shell">
      <section className="hero">
        <div>
          <h1>{seo.heading}<span>.</span></h1>
          <p>{seo.intro || t('Un nouveau pseudo, le temps de t�l�chargement de ton prochain jeu ou ton classement perso. Tout est � port�e de clic.')}</p>
          <a className="button primary" href="#outils">{t("Explorer les outils")} <span aria-hidden></span></a>
        </div>
        {featured && (
          <Link className="feature-card" href={toolHref(featured, language.code)}>
            <span className="category">{t("� d�couvrir")}</span>
            <strong>{featured.title}</strong>
            <p>{featured.description}</p>
            <span className="feature-link">{t("Lancer l'outil")} <span aria-hidden>?</span></span>
          </Link>
        )}
      </section>

      <section className="how-it-works" aria-labelledby="how-title">
        <h2 id="how-title">{t('Comment �a marche ?')}</h2>
        <ol>
          <li><h3>{t('Choisis un outil')}</h3><p>{t('Parcours les g�n�rateurs, les calculateurs ou les tests de performance selon ce que tu veux faire.')}</p></li>
          <li><h3>{t('Renseigne tes param�tres')}</h3><p>{t('Entre tes valeurs pour obtenir une estimation, cr�e un classement ou branche une manette pour la tester.')}</p></li>
          <li><h3>{t('Utilise ton r�sultat')}</h3><p>{t('Consulte le r�sultat, copie un texte ou exporte un classement selon l'outil. Tu peux commencer sans cr�er de compte.')}</p></li>
        </ol>
      </section>
      <section id="outils" className="catalog">
        <h2>{t("Les outils")}</h2>
        {tools.length === 0 && <p>{t("Aucun outil publi� pour le moment.")}</p>}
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
                    <span className="feature-link">{t("Ouvrir")} <span aria-hidden>?</span></span>
                  </Link>
                ))}
              </div>
            </section>
          )
        })}
      </section>
    </main>
  )
}
