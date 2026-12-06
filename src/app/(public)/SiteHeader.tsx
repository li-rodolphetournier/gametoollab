'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useLanguage } from '../../tools/LanguageProvider'
import { alternateHref, catalogHref, homeHref } from '../../tools/routes'
import { useRef, useState } from 'react'
import { toolSections } from '../../tools/navigation'

export function SiteHeader() {
  const { language, options, t } = useLanguage()
  const pathname = usePathname()
  const drawer = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)

  return (
    <header className="site-header">
      <div className="site-topbar">
        <div className="shell header-inner">
          <button type="button" className="menu-toggle" aria-label={t("Ouvrir le menu")}
            aria-haspopup="dialog" aria-controls="site-menu" aria-expanded={open}
            onClick={() => { drawer.current?.showModal(); setOpen(true) }}
          >
            <span className="menu-lines" aria-hidden="true"><i /><i /><i /></span> {t("Menu")}
          </button>
          <div className="header-links">
            <Link className="header-catalog" href={catalogHref(language)}>{t('Tous les outils')} <span aria-hidden="true">↗</span></Link>
            <details className="language-switch">
              <summary className="language-toggle" aria-label={t('Langue')}>
                {language.toUpperCase()} <span aria-hidden="true">⌄</span>
              </summary>
              <ul>
                {options.map(({ code, name, direction }) => (
                  <li key={code}>
                    <Link href={alternateHref(pathname, language, code)} hrefLang={code} lang={code}
                      dir={direction} aria-current={code === language ? 'true' : undefined}>
                      {name}
                    </Link>
                  </li>
                ))}
              </ul>
            </details>
          </div>
        </div>
      </div>
      <div className="header-medallion">
        <Link className="medallion-brand" href={homeHref(language)} aria-label={t("GameToolLab — accueil")}>
          <span className="brand-mark" aria-hidden="true">+ ··</span>
          <span>Game<span className="brand-accent">Tool</span>Lab</span>
        </Link>
        <nav className="nav-arc" aria-label={t("Navigation principale")}>
          {toolSections.slice(0, 4).map(({ id, title }) => (
            <Link key={id} href={catalogHref(language, id)}>{t(title)}</Link>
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
            <button type="button" className="menu-toggle" onClick={() => drawer.current?.close()} aria-label={t("Fermer le menu")}>×</button>
          </div>
          <nav aria-label={t("Toutes les rubriques")}>
            <ul>
              <li><Link href={catalogHref(language)} onClick={() => drawer.current?.close()}>{t("Tous les outils")}</Link></li>
              {toolSections.map(({ id, title }) => (
                <li key={id}><Link href={catalogHref(language, id)} onClick={() => drawer.current?.close()}>{t(title)}</Link></li>
              ))}
            </ul>
          </nav>
          <a className="menu-gamefr" href="https://www.game.fr/">{t("Visiter Game.fr")} <span aria-hidden="true">↗</span></a>
        </div>
      </dialog>
    </header>
  )
}
