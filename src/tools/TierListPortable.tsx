'use client'

import { useId } from 'react'
import { useLanguage } from './LanguageProvider'

type Props = {
  canExport: boolean
  importing: boolean
  disabled: boolean
  onExport: () => void
  onImport: (file: File) => void
}

export function TierListPortable({ canExport, importing, disabled, onExport, onImport }: Props) {
  const hint = useId()
  const { t } = useLanguage()
  return (
    <details className="tier-library">
      <summary>{t('Fichier de tier list modifiable')}</summary>
      <p id={hint}>{t('Le fichier JSON conserve le classement et les images compatibles. L’import crée une nouvelle liste à sauvegarder.')}</p>
      <div className="tier-actions">
        <button type="button" className="button" disabled={!canExport || disabled} onClick={onExport}>
          {t('Exporter la tier list en JSON')}
        </button>
        <label>{t('Importer une tier list JSON')}
          <input type="file" accept=".json,application/json" aria-describedby={hint} disabled={disabled || importing} onChange={(event) => {
            const file = event.currentTarget.files?.[0]
            event.currentTarget.value = ''
            if (file) onImport(file)
          }} />
        </label>
      </div>
    </details>
  )
}
