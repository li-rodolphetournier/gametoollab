'use client'

import { useLanguage } from './LanguageProvider'

import { useState } from 'react'

const tiers = [
  { id: 'S', color: '#f48187' },
  { id: 'A', color: '#ffac81' },
  { id: 'B', color: '#ffd17d' },
  { id: 'C', color: '#e5e58f' },
  { id: 'D', color: '#a8dc99' },
] as const

type Rank = (typeof tiers)[number]['id'] | 'pending'
type Entry = { id: string; label: string; rank: Rank; image?: string }
const maxEntries = 24

function readImage(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

async function drawEntry(ctx: CanvasRenderingContext2D, entry: Entry, x: number, y: number) {
  ctx.fillStyle = '#30364a'
  ctx.fillRect(x, y, 132, 72)
  if (entry.image) {
    const img = new Image()
    img.src = entry.image
    try {
      await img.decode()
      const scale = Math.min(128 / img.width, 45 / img.height)
      const width = img.width * scale
      ctx.drawImage(img, x + (132 - width) / 2, y + 3, width, img.height * scale)
    } catch {
      // The label still identifies an entry with an unreadable image.
    }
  }
  ctx.fillStyle = '#fff'
  ctx.font = 'bold 14px sans-serif'
  ctx.fillText(entry.label, x + 7, y + (entry.image ? 64 : 43), 118)
}

async function exportRanking(entries: Entry[], title: string) {
  const columns = 5
  const rows = tiers.map((tier) => ({
    ...tier,
    entries: entries.filter((entry) => entry.rank === tier.id),
  }))
  const rowHeight = (count: number) => 16 + Math.max(1, Math.ceil(count / columns)) * 80
  const canvas = document.createElement('canvas')
  canvas.width = 800
  canvas.height = 70 + rows.reduce((height, row) => height + rowHeight(row.entries.length) + 8, 0)
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas unavailable')
  ctx.fillStyle = '#11131d'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.fillStyle = '#fff'
  ctx.font = 'bold 25px sans-serif'
  ctx.fillText(title, 18, 38)

  let y = 60
  for (const row of rows) {
    const height = rowHeight(row.entries.length)
    ctx.fillStyle = '#202534'
    ctx.fillRect(12, y, 776, height)
    ctx.fillStyle = row.color
    ctx.fillRect(12, y, 56, height)
    ctx.fillStyle = '#171a24'
    ctx.font = 'bold 30px sans-serif'
    ctx.fillText(row.id, 30, y + 54)
    for (const [index, entry] of row.entries.entries()) {
      await drawEntry(ctx, entry, 78 + (index % columns) * 142, y + 8 + Math.floor(index / columns) * 80)
    }
    y += height + 8
  }

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
  if (!blob) throw new Error('Image export unavailable')
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.download = 'gametoollab-tier-list.png'
  link.href = url
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 30_000)
}

export function TierList() {
  const { t } = useLanguage()
  const [entries, setEntries] = useState<Entry[]>([])
  const [label, setLabel] = useState('')
  const [file, setFile] = useState<File>()
  const [fileInputKey, setFileInputKey] = useState(0)
  const [feedback, setFeedback] = useState('')
  const [adding, setAdding] = useState(false)
  const [exporting, setExporting] = useState(false)

  async function addEntry() {
    const name = label.trim()
    if (!name || entries.length >= maxEntries) return
    if (file && (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 2 * 1024 * 1024)) {
      setFeedback(t("Choisis une image PNG, JPEG ou WebP de 2 Mo maximum."))
      return
    }

    setAdding(true)
    try {
      const image = file ? await readImage(file) : undefined
      setEntries((current) => [...current, { id: crypto.randomUUID(), label: name, rank: 'pending', image }])
      setLabel('')
      setFile(undefined)
      setFileInputKey((key) => key + 1)
      setFeedback(t('{name} ajouté.', { name }))
    } catch {
      setFeedback(t("Impossible de lire cette image."))
    } finally {
      setAdding(false)
    }
  }

  async function download() {
    setExporting(true)
    try {
      await exportRanking(entries, t('Ma tier list · GameToolLab'))
      setFeedback(t("Image PNG prête."))
    } catch {
      setFeedback(t("Impossible d’exporter le classement."))
    } finally {
      setExporting(false)
    }
  }

  function renderEntries(rank: Rank) {
    return entries.filter((entry) => entry.rank === rank).map((entry) => (
      <li className="tier-entry" key={entry.id}>
        {entry.image && <img src={entry.image} alt="" width={100} height={56} />}
        <strong>{entry.label}</strong>
        <select aria-label={t("Rang de {label}", { label: entry.label })} value={entry.rank} onChange={(event) => {
          const nextRank = event.target.value as Rank
          setEntries((items) => items.map((item) => item.id === entry.id ? { ...item, rank: nextRank } : item))
        }}>
          <option value="pending">{t("À classer")}</option>
          {tiers.map((tier) => <option key={tier.id} value={tier.id}>{tier.id}</option>)}
        </select>
        <button type="button" className="button remove" aria-label={t("Retirer {name}", { name: entry.label })} onClick={() =>
          setEntries((items) => items.filter((item) => item.id !== entry.id))
        }>{t("Retirer")}</button>
      </li>
    ))
  }

  return (
    <section className="panel" aria-label={t("Créateur de tier lists")}>
      <form onSubmit={(event) => { event.preventDefault(); void addEntry() }}>
        <div className="fields">
          <label>{t("Élément à classer")}
            <input required maxLength={40} placeholder={t("Ex. Mon jeu préféré")} value={label} onChange={(event) => setLabel(event.target.value)} />
          </label>
          <label>{t("Image (facultative, 2 Mo max.)")}
            <input key={fileInputKey} type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => setFile(event.target.files?.[0])} />
          </label>
        </div>
        <button className="button primary" disabled={adding || entries.length >= maxEntries}>{t("Ajouter")}</button>
      </form>
      {entries.length >= maxEntries && <p>{t('Le classement peut contenir jusqu’à {count} éléments.', { count: maxEntries })}</p>}
      <div className="tier-board">
        {tiers.map((tier) => (
          <section className="tier-row" key={tier.id} aria-label={t("Rang {id}", { id: tier.id })}>
            <h2 style={{ backgroundColor: tier.color }}>{tier.id}</h2>
            <ul>{renderEntries(tier.id)}</ul>
          </section>
        ))}
      </div>
      {entries.some((entry) => entry.rank === 'pending') && (
        <section className="pending">
          <h2>{t("À classer")}</h2>
          <ul>{renderEntries('pending')}</ul>
        </section>
      )}
      <button type="button" className="button" disabled={exporting || !entries.some((entry) => entry.rank !== 'pending')} onClick={() => void download()}>
        {t("Exporter le classement en PNG")}
      </button>
      <p role="status">{feedback}</p>
    </section>
  )
}
