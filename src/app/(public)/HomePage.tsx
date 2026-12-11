import Link from 'next/link'
import { toolSections } from '../../tools/navigation'
import { publishedTools } from '../../tools/public-catalog'

import { availableLanguages } from '../../tools/available-languages'
import { catalogHref, homeHref, pageAlternates, toolHref } from '../../tools/routes'
import { seoMetadata } from '../../tools/seo-metadata'
import { getSeoPage } from '../../tools/seo-page-data'
import type { SiteLanguage } from '../../tools/site-languages'
import { translate } from '../../tools/translate'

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

  return (
    <main className="shell">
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
