'use client'

import Link from 'next/link'
import { useLanguage } from '../../tools/LanguageProvider'
import { toolSections } from '../../tools/navigation'
import { catalogHref, homeHref } from '../../tools/routes'

export function ClassicNavigation() {
  const { language, t } = useLanguage()
  return (
    <div className="header-classic shell">
      <Link href={homeHref(language)} aria-label={t('GamerToolLab - accueil')}>
        <img src="/branding/gamertoollab-color-logo.webp" alt="" width={2048} height={682} fetchPriority="high" />
      </Link>
      <nav aria-label={t('Navigation principale')}>
        <Link href={catalogHref(language)}>{t('Tous les outils')}</Link>
        {toolSections.map(({ id, title }) => (
          <Link key={id} href={catalogHref(language, id)}>{t(title)}</Link>
        ))}
      </nav>
    </div>
  )
}
