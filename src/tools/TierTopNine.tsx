'use client'

import { useId, useState } from 'react'
import { useLanguage } from './LanguageProvider'
import type { Entry } from './tier-list-storage'
import { initialTopNine, makeTopNinePng, placeInTopNine, topNineFilename, visibleTopNine, type TopNineSlots } from './tier-top-nine'
import styles from './TierTopNine.module.css'

export function TierTopNine({ entries, title }: { entries: Entry[]; title: string }) {
  const { t } = useLanguage()
  const headingId = useId()
  const helpId = useId()
  const [customSlots, setCustomSlots] = useState<TopNineSlots>()
  const [exporting, setExporting] = useState(false)
  const [status, setStatus] = useState('')
  const slots = customSlots ? visibleTopNine(customSlots, entries) : initialTopNine(entries)
  const cardsById = new Map(entries.map((entry) => [entry.id, entry]))
  const cards = slots.map((id) => id === null ? undefined : cardsById.get(id))
  const shortTitle = title.trim()
  const exportTitle = shortTitle ? `${t('Top 9')} · ${shortTitle}` : t('Mon Top 9 · GamerToolLab')

  async function exportPng() {
    setExporting(true)
    setStatus('')
    try {
      const png = await makeTopNinePng(cards, exportTitle, t('Emplacement vide'))
      const url = URL.createObjectURL(png)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = topNineFilename(shortTitle)
      anchor.click()
      setTimeout(() => URL.revokeObjectURL(url), 30_000)
      setStatus(t('PNG du Top 9 prêt.'))
    } catch {
      setStatus(t('Impossible d’exporter le Top 9.'))
    } finally {
      setExporting(false)
    }
  }

  return (
    <details className={styles.module}>
      <summary className={styles.summary} id={headingId}>{t('Top 9')}</summary>
      <section className={styles.body} aria-labelledby={headingId} aria-describedby={helpId}>
        <p id={helpId}>{t('Le Top 9 reprend les premières cartes classées de S à D. Choisis une carte par case : si elle est déjà placée, les deux cases échangent leur contenu. Ta tier list reste intacte.')}</p>
        <ol className={styles.grid}>
          {cards.map((entry, index) => (
            <li className={styles.slot} key={index}>
              <span className={styles.number} aria-hidden="true">{index + 1}</span>
              <div className={styles.card}>
                {entry?.image && <img src={entry.image} alt="" width={100} height={72} />}
                <span>{entry?.label ?? t('Emplacement vide')}</span>
              </div>
              <label className={styles.selection}>
                <span className={styles.srOnly}>{t('Carte à la place {position}', { position: index + 1 })}</span>
                <select value={slots[index] ?? ''} disabled={entries.length === 0} onChange={(event) => {
                  setCustomSlots(placeInTopNine(slots, index, event.target.value || null))
                  setStatus('')
                }}>
                  <option value="">{t('Emplacement vide')}</option>
                  {entries.map((card) => <option value={card.id} key={card.id}>{card.label}</option>)}
                </select>
              </label>
            </li>
          ))}
        </ol>
        <div className={styles.actions}>
          <button type="button" className="button" disabled={!customSlots} onClick={() => { setCustomSlots(undefined); setStatus('') }}>
            {t('Reprendre l’ordre des rangs')}
          </button>
          <button type="button" className="button" disabled={exporting || !cards.some(Boolean)} onClick={() => void exportPng()}>
            {t('Exporter le Top 9 en PNG')}
          </button>
        </div>
        <p role="status">{status}</p>
      </section>
    </details>
  )
}
