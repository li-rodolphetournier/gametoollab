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
            <Link className="header-catalog" href={catalogHref(language)}>{t('Tous les outils')} <span aria-hidden="true">?</span></Link>
            <details className="language-switch">
              <summary className="language-toggle" aria-label={t('Langue')}>
                {language.toUpperCase()} <span aria-hidden="true">?</span>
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
        <Link className="medallion-brand" href={homeHref(language)} aria-label={t("GameToolLab - accueil")}>
          <img className="medallion-logo" src="/branding/gametoollab-logo.webp" alt="" width={700} height={571} fetchPriority="high" />
        </Link>
        <nav className="nav-arc" aria-label={t("Navigation principale")}>
          <svg viewBox="0 0 328 192" preserveAspectRatio="none" aria-hidden="false">
            <defs>
              <path id="medallion-menu-curve" d="M 12,84 C 25,141 96,166 164,166 C 232,166 303,141 316,84" />
              <path id="medallion-menu-left" d="M 46,98 C 51,132 83,158 130,167" />
              <path id="medallion-menu-right" d="M 203,167 C 251,158 283,132 289,98" />
            </defs>
            {toolSections.slice(0, 4).map(({ id, title }, index) => (
              <a key={id} href={catalogHref(language, id)} aria-label={t(title)}>
                <text>
                  <textPath
                    href={index === 0 ? '#medallion-menu-left' : index === 3 ? '#medallion-menu-right' : '#medallion-menu-curve'}
                    startOffset={index === 0 || index === 3 ? '50%' : `${index === 1 ? 39 : 56}%`}
                    textAnchor="middle"
                  >{t(title)}</textPath>
                </text>
              </a>
            ))}
          </svg>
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
          <a className="menu-gamefr" href="https://www.game.fr/">{t("Visiter Game.fr")} <span aria-hidden="true">?</span></a>
        </div>
      </dialog>
    </header>
  )
}
