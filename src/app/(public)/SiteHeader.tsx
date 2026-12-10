'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useLanguage } from '../../tools/LanguageProvider'
import { alternateHref, catalogHref, homeHref } from '../../tools/routes'
import { useRef, useState } from 'react'
import { toolSections } from '../../tools/navigation'
import { ClassicNavigation } from './ClassicNavigation'

// Positions: Générateurs, Texte, Calculateurs, Performance.
// Adjust radiusX/radiusY to fit the logo and offsets to slide words along the curve.
const menuArcs = [
  { size: 'desktop', centerY: 82, radiusX: 120, radiusY: 89, offsets: [16, 38, 58, 84] },
  { size: 'mobile', centerY: 80, radiusX: 108, radiusY: 88, offsets: [15, 38, 58, 85] },
] as const

function menuArcPath(centerY: number, radiusX: number, radiusY: number) {
  return `M ${164 - radiusX},${centerY} A ${radiusX},${radiusY} 0 0 0 164,${centerY + radiusY} A ${radiusX},${radiusY} 0 0 0 ${164 + radiusX},${centerY}`
}

export function SiteHeader({ variant = 'round' }: { variant?: 'round' | 'classic' }) {
  const { language, options, t } = useLanguage()
  const pathname = usePathname()
  const drawer = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)

  return (
    <header className={`site-header${variant === 'classic' ? ' site-header--classic' : ''}`}>
      <div className="site-topbar">
        <div className="shell header-inner">
          <button type="button" className="menu-toggle" aria-label={t("Ouvrir le menu")}
            aria-haspopup="dialog" aria-controls="site-menu" aria-expanded={open}
            onClick={() => { drawer.current?.showModal(); setOpen(true) }}
          >
            <span className="menu-lines" aria-hidden="true"><i /><i /><i /></span>
          </button>
          <div className="header-actions">
            <button type="button" className="theme-toggle" aria-label={t("Changer le thème")} title={t("Changer le thème")}
              onClick={() => {
                const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light'
                document.documentElement.dataset.theme = next
                try { localStorage.setItem('gametoollab-theme', next) } catch { /* Storage may be disabled. */ }
              }}
            >
              <span className="theme-sun" aria-hidden="true">☀</span>
              <span className="theme-moon" aria-hidden="true">☾</span>
            </button>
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
      {variant === 'classic' ? <ClassicNavigation /> : <div className="header-medallion">
        <Link className="medallion-brand" href={homeHref(language)} aria-label={t("GamerToolLab - accueil")}>
          <img className="medallion-logo" src="/branding/gamertoollab-color-logo.webp" alt="" width={2048} height={682} fetchPriority="high" />
        </Link>
        <nav className="nav-arc" aria-label={t("Navigation principale")}>
          {menuArcs.map(({ size, centerY, radiusX, radiusY, offsets }) => (
            <svg key={size} className={`nav-arc-${size}`} viewBox="0 0 328 192" preserveAspectRatio="none">
              <defs><path id={`medallion-menu-${size}`} d={menuArcPath(centerY, radiusX, radiusY)} /></defs>
              {toolSections.slice(0, 4).map(({ id, title }, index) => (
                <a key={id} href={catalogHref(language, id)} aria-label={t(title)}>
                  <text><textPath href={`#medallion-menu-${size}`} startOffset={`${offsets[index]}%`} textAnchor="middle">{t(title)}</textPath></text>
                </a>
              ))}
            </svg>
          ))}
        </nav>
      </div>}
      <dialog className="menu-drawer" id="site-menu" ref={drawer} aria-labelledby="menu-title"
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) drawer.current?.close()
        }}
      >
        <div className="menu-drawer-content">
          <div className="menu-drawer-heading">
            <h2 id="menu-title">GamerToolLab</h2>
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
        </div>
      </dialog>
    </header>
  )
}
