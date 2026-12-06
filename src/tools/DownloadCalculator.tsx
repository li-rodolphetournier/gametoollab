'use client'

import { useLanguage } from './LanguageProvider'

import { useState } from 'react'

function formatDuration(seconds: number, daysUnit: string) {
  const remaining = Math.ceil(seconds)
  const days = Math.floor(remaining / 86400)
  const hours = Math.floor((remaining % 86400) / 3600)
  const minutes = Math.floor((remaining % 3600) / 60)
  const secondsPart = remaining % 60
  return [
    days && `${days} ${daysUnit}`,
    hours && `${hours} h`,
    minutes && `${minutes} min`,
    secondsPart && `${secondsPart} s`,
  ].filter(Boolean).join(' ')
}

export function DownloadCalculator() {
  const { language, t } = useLanguage()
  const [size, setSize] = useState('80')
  const [sizeUnit, setSizeUnit] = useState('GB')
  const [speed, setSpeed] = useState('100')
  const [speedUnit, setSpeedUnit] = useState('Mbps')
  const megabytes = Number(size) * (sizeUnit === 'GB' ? 1000 : 1)
  const megabitsPerSecond = Number(speed) * (speedUnit === 'MBps' ? 8 : 1)
  const seconds = megabytes * 8 / megabitsPerSecond
  const valid = megabytes > 0 && megabitsPerSecond > 0 && Number.isSafeInteger(Math.ceil(seconds))

  return (
    <section className="panel" aria-label={t("Calcul du téléchargement")}>
      <div className="fields">
        <fieldset>
          <legend>{t("Taille du jeu")}</legend>
          <div className="unit-field">
            <input aria-label={t("Taille du jeu")} type="number" min="0" step="any" value={size} onChange={(event) => setSize(event.target.value)} />
            <select aria-label={t("Unité de taille")} value={sizeUnit} onChange={(event) => setSizeUnit(event.target.value)}>
              <option value="GB">{t("Go")}</option><option value="MB">{t("Mo")}</option>
            </select>
          </div>
        </fieldset>
        <fieldset>
          <legend>{t("Vitesse de téléchargement")}</legend>
          <div className="unit-field">
            <input aria-label={t("Vitesse de téléchargement")} type="number" min="0" step="any" value={speed} onChange={(event) => setSpeed(event.target.value)} />
            <select aria-label={t("Unité de vitesse")} value={speedUnit} onChange={(event) => setSpeedUnit(event.target.value)}>
              <option value="Mbps">{t("Mbit/s")}</option><option value="MBps">{t("Mo/s")}</option>
            </select>
          </div>
        </fieldset>
      </div>
      <div className="estimate">
        <div>{t("Temps estimé")}</div>
        <output aria-live="polite">{valid ? formatDuration(seconds, language === 'en' ? 'd' : 'j') : t("Renseigne deux valeurs positives")}</output>
      </div>
      <p>{t("Le calcul suppose une vitesse constante. Le Wi-Fi, les serveurs et l’installation du jeu peuvent rallonger l’attente.")}</p>
    </section>
  )
}
