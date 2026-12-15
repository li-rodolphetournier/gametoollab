'use client'

import Link from 'next/link'
import { CatalogIcon } from './CatalogIcon'
import { HeaderLogo } from './HeaderLogo'
import { useLanguage } from '../../tools/LanguageProvider'
import { toolSections } from '../../tools/navigation'
import { catalogHref, homeHref } from '../../tools/routes'

export function ClassicNavigation() {
  const { language, t } = useLanguage()
  return (
    <div className="header-classic shell">
      <Link href={homeHref(language)} aria-label={t('GamerToolLab - accueil')}>
        <HeaderLogo variant="classic" />
      </Link>
      <nav aria-label={t('Navigation principale')}>
        <Link href={catalogHref(language)}>{t('Tous les outils')}</Link>
        {toolSections.map(({ id, title }) => (
          <Link key={id} className={`category-${id}`} href={catalogHref(language, id)}><CatalogIcon name={id} size={17} />{t(title)}</Link>
        ))}
      </nav>
    </div>
  )
}
