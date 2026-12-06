import Link from 'next/link'
import { catalogHref, homeHref } from '../../tools/routes'
import { translate, type Language } from '../../tools/translate'
import { toolSections } from '../../tools/navigation'

export function SiteFooter({ language }: { language: Language }) {
  const t = (message: string) => translate(language, message)
  return (
    <footer className="site-footer">
      <div className="shell footer-inner">
        <div className="footer-identity">
          <Link className="brand" href={homeHref(language)}>Game<span>Tool</span>Lab</Link>
          <p>{t("La boîte à outils des joueurs.")}</p>
        </div>
        <nav aria-label={t("Rubriques outils")}>
          <h2>{t("Les outils")}</h2>
          <ul className="footer-sections">
            {toolSections.map(({ id, title }) => <li key={id}><Link href={catalogHref(language, id)}>{t(title)}</Link></li>)}
          </ul>
        </nav>
        <nav aria-label={t("L’écosystème Game.fr")}>
          <h2>{t("À découvrir")}</h2>
          <ul>
            <li><a href="https://www.game.fr/">Game.fr <span aria-hidden="true">↗</span></a></li>
            <li><Link href={catalogHref(language)}>{t("Tout le catalogue")}</Link></li>
          </ul>
        </nav>
      </div>
    </footer>
  )
}
