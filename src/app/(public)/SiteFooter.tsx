import Link from 'next/link'
import { informationHref, informationPages, type InformationPage } from '../../tools/information'
import { catalogHref, homeHref } from '../../tools/routes'
import { translate } from '../../tools/translate'
import type { SiteLanguage } from '../../tools/site-languages'
import { guideCollectionPath } from '../../tools/practical-guides'
import { toolSections } from '../../tools/navigation'

export function SiteFooter({ language }: { language: SiteLanguage }) {
  const t = (message: string) => translate(language.code, message, undefined, language.translations)
  return (
    <footer className="site-footer">
      <div className="shell footer-inner">
        <div className="footer-identity">
          <Link className="brand" href={homeHref(language.code)}>Gamer<span>Tool</span>Lab</Link>
          <p>{t("La boîte à outils des joueurs.")}</p>
        </div>
        <nav aria-label={t("Rubriques outils")}>
          <h2>{t("Les outils")}</h2>
          <ul className="footer-sections">
            {toolSections.map(({ id, title }) => <li key={id}><Link href={catalogHref(language.code, id)}>{t(title)}</Link></li>)}
          </ul>
        </nav>
        <nav aria-label={t("À découvrir")}>
          <h2>{t("À découvrir")}</h2>
          <ul>
            <li><Link href={catalogHref(language.code)}>{t("Tout le catalogue")}</Link></li>
            {language.code === 'fr' && <li><Link href={guideCollectionPath}>Guides pratiques</Link></li>}
          </ul>
        </nav>
        <nav className="footer-legal" aria-label={t('Informations du site')}>
          <ul>
            {(Object.keys(informationPages) as InformationPage[]).map((page) => (
              <li key={page}><Link href={informationHref(page, language.code)}>{t(informationPages[page].title)}</Link></li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  )
}

