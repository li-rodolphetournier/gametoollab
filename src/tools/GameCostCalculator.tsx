'use client'

import { useLanguage } from './LanguageProvider'

import { useState } from 'react'

const inputs = [
  { id: 'price', label: 'Prix du jeu (€)', min: 0, step: 0.01 },
  { id: 'extras', label: 'DLC et autres achats (€)', min: 0, step: 0.01 },
  { id: 'resale', label: 'Montant récupéré à la revente (€)', min: 0, step: 0.01 },
  { id: 'hours', label: 'Heures jouées ou prévues', min: 0.01, step: 0.01 },
] as const

export function GameCostCalculator() {
  const { language, t } = useLanguage()
  const euros = new Intl.NumberFormat(language, { style: 'currency', currency: 'EUR' })
  const hourlyEuros = new Intl.NumberFormat(language, { style: 'currency', currency: 'EUR', minimumFractionDigits: 2, maximumFractionDigits: 4 })
  const [values, setValues] = useState({ price: '60', extras: '', resale: '', hours: '30' })
  const price = Number(values.price)
  const extras = Number(values.extras)
  const resale = Number(values.resale)
  const hours = Number(values.hours)
  const total = price + extras - resale
  const costPerHour = total / hours
  const valid = values.price !== '' && price >= 0 && extras >= 0 && resale >= 0
    && hours >= 0.01 && Number.isFinite(costPerHour)

  return (
    <section className="panel" aria-label={t("Calcul du coût horaire")}>
      <div className="fields">
        {inputs.map(({ id, label, min, step }) => (
          <label key={id}>{t(label)}
            <input
              type="number" min={min} step={step} inputMode="decimal" value={values[id]}
              onChange={(event) => setValues({ ...values, [id]: event.target.value })}
            />
          </label>
        ))}
      </div>
      <div className="estimate">
        <div>{t("Coût par heure de jeu")}</div>
        <output aria-live="polite">
          {valid ? `${hourlyEuros.format(costPerHour)} / h` : t("Renseigne un prix et une durée valides")}
        </output>
        {valid && <p>{t('Coût net total {total}', { total: euros.format(total) })}</p>}
      </div>
      <p>{t("Le coût net correspond au prix du jeu et des achats liés, moins le montant récupéré à la revente.")}</p>
    </section>
  )
}
