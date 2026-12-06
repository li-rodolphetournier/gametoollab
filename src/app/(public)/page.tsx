import Link from 'next/link'
import { toolSections } from '../../tools/navigation'
import { publishedTools } from '../../tools/public-catalog'

export const dynamic = 'force-dynamic'

export default async function Home() {
  const tools = await publishedTools()
  const featured = tools[0]

  return (
    <main className="shell">
      <section className="hero">
        <div>
          <h1>La boîte à outils<br />des joueurs<span>.</span></h1>
          <p>Un nouveau pseudo, le temps de téléchargement de ton prochain jeu ou ton classement perso. Tout est à portée de clic.</p>
          <a className="button primary" href="#outils">Explorer les outils <span aria-hidden>↓</span></a>
        </div>
        {featured && (
          <Link className="feature-card" href={`/outils/${featured.slug}`}>
            <span className="category">À découvrir</span>
            <strong>{featured.title}</strong>
            <p>{featured.description}</p>
            <span className="feature-link">Lancer l’outil <span aria-hidden>↗</span></span>
          </Link>
        )}
      </section>

      <section id="outils" className="catalog">
        <h2>Les outils</h2>
        {tools.length === 0 && <p>Aucun outil publié pour le moment.</p>}
        {toolSections.map(({ id, title }) => {
          const entries = tools.filter((tool) => tool.category === title)
          if (entries.length === 0) return null

          return (
            <section id={id} key={id} className="catalog-section" aria-labelledby={`${id}-title`}>
              <h3 id={`${id}-title`}>{title}</h3>
              <div className="tool-grid">
                {entries.map((tool) => (
                  <Link className="tool-card" key={tool.slug} href={`/outils/${tool.slug}`}>
                    <h4>{tool.title}</h4>
                    <p>{tool.description}</p>
                    <span className="feature-link">Ouvrir <span aria-hidden>↗</span></span>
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
