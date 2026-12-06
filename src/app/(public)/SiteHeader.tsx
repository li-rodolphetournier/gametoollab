'use client'

import Link from 'next/link'
import { useRef, useState } from 'react'
import { toolSections } from '../../tools/navigation'

export function SiteHeader() {
  const drawer = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)

  return (
    <header className="site-header">
      <div className="site-topbar">
        <div className="shell header-inner">
          <button type="button" className="menu-toggle" aria-label="Ouvrir le menu"
            aria-haspopup="dialog" aria-controls="site-menu" aria-expanded={open}
            onClick={() => { drawer.current?.showModal(); setOpen(true) }}
          >
            <span className="menu-lines" aria-hidden="true"><i /><i /><i /></span> Menu
          </button>
          <Link className="header-catalog" href="/#outils">Tous les outils <span aria-hidden="true">↗</span></Link>
        </div>
      </div>
      <div className="header-medallion">
        <Link className="medallion-brand" href="/" aria-label="GameToolLab — accueil">
          <span className="brand-mark" aria-hidden="true">+ ··</span>
          <span>Game<span className="brand-accent">Tool</span>Lab</span>
        </Link>
        <nav className="nav-arc" aria-label="Navigation principale">
          {toolSections.slice(0, 4).map(({ id, title }) => (
            <Link key={id} href={`/#${id}`}>{title}</Link>
          ))}
        </nav>
      </div>
      <dialog className="menu-drawer" id="site-menu" ref={drawer} aria-labelledby="menu-title"
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) drawer.current?.close()
        }}
      >
        <div className="menu-drawer-content">
          <div className="menu-drawer-heading">
            <h2 id="menu-title">GameToolLab</h2>
            <button type="button" className="menu-toggle" onClick={() => drawer.current?.close()} aria-label="Fermer le menu">×</button>
          </div>
          <nav aria-label="Toutes les rubriques">
            <ul>
              <li><Link href="/#outils" onClick={() => drawer.current?.close()}>Tous les outils</Link></li>
              {toolSections.map(({ id, title }) => (
                <li key={id}><Link href={`/#${id}`} onClick={() => drawer.current?.close()}>{title}</Link></li>
              ))}
            </ul>
          </nav>
          <a className="menu-gamefr" href="https://www.game.fr/">Visiter Game.fr <span aria-hidden="true">↗</span></a>
        </div>
      </dialog>
    </header>
  )
}
