'use client'

import { useLanguage } from './LanguageProvider'

import { useState } from 'react'

const presets = { 'VALORANT': 0.07, 'Counter-Strike 2': 0.022, 'Apex Legends': 0.022 } as const
const custom = 'Coefficient personnalisé'
type Game = keyof typeof presets | typeof custom
type Settings = { game: Game; dpi: string; yaw: string }


function coefficient({ game, yaw }: Settings) {
  return game === custom ? Number(yaw) : presets[game]
}

function Side({ label, settings, onChange }: { label: string; settings: Settings; onChange: (value: Settings) => void }) {
  const { t } = useLanguage()

  return (
    <fieldset className="settings-side">
      <legend>{label}</legend>
      <label>{t('Jeu')}
        <select value={settings.game} onChange={(event) => onChange({ ...settings, game: event.target.value as Game })}>
          {Object.keys(presets).map((game) => <option key={game}>{game}</option>)}
          <option value={custom}>{t(custom)}</option>
        </select>
      </label>
      <label>DPI
        <input type="number" min="1" step="1" value={settings.dpi} onChange={(event) => onChange({ ...settings, dpi: event.target.value })} />
      </label>
      {settings.game === custom && (
        <label>{t('Coefficient de rotation horizontal')}
          <input type="number" min="0" step="any" value={settings.yaw} onChange={(event) => onChange({ ...settings, yaw: event.target.value })} />
        </label>
      )}
    </fieldset>
  )
}

export function MouseSensitivityConverter() {
  const { language, t } = useLanguage()
  const formatDistance = new Intl.NumberFormat(language, { maximumFractionDigits: 2 })
  const [source, setSource] = useState<Settings>({ game: 'VALORANT', dpi: '800', yaw: '' })
  const [target, setTarget] = useState<Settings>({ game: 'Counter-Strike 2', dpi: '800', yaw: '' })
  const [sensitivity, setSensitivity] = useState('0.4')
  const [feedback, setFeedback] = useState('')
  const sourceDpi = Number(source.dpi)
  const targetDpi = Number(target.dpi)
  const sourceYaw = coefficient(source)
  const targetYaw = coefficient(target)
  const degreesPerInch = Number(sensitivity) * sourceDpi * sourceYaw
  const destination = degreesPerInch / (targetDpi * targetYaw)
  const distance = 360 * 2.54 / degreesPerInch
  const valid = [degreesPerInch, destination, distance, sourceYaw, targetYaw]
    .every((value) => Number.isFinite(value) && value > 0)
    && [sourceDpi, targetDpi].every((value) => Number.isSafeInteger(value) && value > 0)
    && Number(sensitivity) > 0
  const setting = valid ? Number(destination.toPrecision(8)).toString() : ''

  return (
    <section className="panel" aria-label={t("Conversion de sensibilité")}>
      <div className="fields">
        <Side label={t("Réglage actuel")} settings={source} onChange={(value) => { setSource(value); setFeedback('') }} />
        <Side label={t("Réglage cible")} settings={target} onChange={(value) => { setTarget(value); setFeedback('') }} />
        <label>{t("Sensibilité actuelle")}
          <input type="number" min="0" step="any" value={sensitivity} onChange={(event) => {
            setSensitivity(event.target.value)
            setFeedback('')
          }} />
        </label>
      </div>
      <div className="estimate">
        <div>{t("Sensibilité équivalente")}</div>
        <output aria-live="polite">{valid ? setting : t("Vérifie les valeurs saisies")}</output>
        {valid && (
          <>
            <p>{t('{distance} cm pour un tour complet', { distance: formatDistance.format(distance) })}</p>
            <button type="button" className="button" onClick={async () => {
              try {
                await navigator.clipboard.writeText(setting)
                setFeedback(t("Réglage copié."))
              } catch {
                setFeedback(t("Sélectionne la valeur pour la copier manuellement."))
              }
            }}>{t("Copier la sensibilité")}</button>
          </>
        )}
        <p role="status">{feedback}</p>
      </div>
      <p>{t("La conversion compare la rotation horizontale sans zoom. Les multiplicateurs de visée et l’accélération de la souris peuvent modifier le ressenti.")}</p>
    </section>
  )
}
