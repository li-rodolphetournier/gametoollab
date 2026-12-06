import Link from 'next/link'
import { toolSections } from '../../tools/navigation'

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell footer-inner">
        <div className="footer-identity">
          <Link className="brand" href="/">Game<span>Tool</span>Lab</Link>
          <p>La boîte à outils des joueurs.</p>
        </div>
        <nav aria-label="Rubriques outils">
          <h2>Les outils</h2>
          <ul className="footer-sections">
            {toolSections.map(({ id, title }) => <li key={id}><Link href={`/#${id}`}>{title}</Link></li>)}
          </ul>
        </nav>
        <nav aria-label="L’écosystème Game.fr">
          <h2>À découvrir</h2>
          <ul>
            <li><a href="https://www.game.fr/">Game.fr <span aria-hidden="true">↗</span></a></li>
            <li><Link href="/#outils">Tout le catalogue</Link></li>
          </ul>
        </nav>
      </div>
    </footer>
  )
}
