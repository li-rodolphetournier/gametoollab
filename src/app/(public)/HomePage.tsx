import Link from 'next/link'
import { toolSections } from '../../tools/navigation'
import { publishedTools } from '../../tools/public-catalog'

import { pageAlternates, toolHref } from '../../tools/routes'
import { translate } from '../../tools/translate'
import { availableLanguages } from '../../tools/available-languages'
import type { SiteLanguage } from '../../tools/site-languages'

export async function homeMetadata(language: SiteLanguage) {
  const available = (await availableLanguages())
    .filter((entry) => entry.id === undefined || Object.keys(entry.translations ?? {}).length > 0)
    .map((entry) => entry.code)
  return {
    alternates: pageAlternates(language.code, available),
    robots: available.includes(language.code) ? undefined : { index: false, follow: true },
  }
}

export async function HomePage({ language }: { language: SiteLanguage }) {
  const tools = await publishedTools(language)
  const t = (message: string) => translate(language.code, message, undefined, language.translations)
  const featured = tools[0]

  return (
    <main className="shell">
      <section className="hero">
        <div>
          <h1>{t("La boîte à outils")}<br />{t("des joueurs")}<span>.</span></h1>
          <p>{t('Un nouveau pseudo, le temps de téléchargement de ton prochain jeu ou ton classement perso. Tout est à portée de clic.')}</p>
          <a className="button primary" href="#outils">{t("Explorer les outils")} <span aria-hidden>↓</span></a>
        </div>
        {featured && (
          <Link className="feature-card" href={toolHref(featured, language.code)}>
            <span className="category">{t("À découvrir")}</span>
            <strong>{featured.title}</strong>
            <p>{featured.description}</p>
            <span className="feature-link">{t("Lancer l’outil")} <span aria-hidden>↗</span></span>
          </Link>
        )}
      </section>

      <section id="outils" className="catalog">
        <h2>{t("Les outils")}</h2>
        {tools.length === 0 && <p>{t("Aucun outil publié pour le moment.")}</p>}
        {toolSections.map(({ id, title }) => {
          const entries = tools.filter((tool) => tool.category === title)
          if (entries.length === 0) return null

          return (
            <section id={id} key={id} className="catalog-section" aria-labelledby={`${id}-title`}>
              <h3 id={`${id}-title`}>{t(title)}</h3>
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
    </main>
  )
}
