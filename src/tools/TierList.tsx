'use client'

import { TierListDuel } from './TierListDuel'
import { useLanguage } from './LanguageProvider'

import { TierListPortable } from './TierListPortable'
import { maxTierTransferBytes, parseTierTransfer, portableTierMaxEntries, serializeTierTransfer } from './tier-list-portable'
import { useEffect, useState } from 'react'
import { TierTopNine } from './TierTopNine'
import { deleteTierList, readTierLists, saveTierList, type Entry, type Rank, type SavedList } from './tier-list-storage'

import { useTierDrag } from './use-tier-drag'
import { illustratedTierTemplates } from './tier-template-genres'

const tiers = [
  { id: 'S', color: '#f48187' },
  { id: 'A', color: '#ffac81' },
  { id: 'B', color: '#ffd17d' },
  { id: 'C', color: '#e5e58f' },
  { id: 'D', color: '#a8dc99' },
] as const

const emptyEntries: Entry[] = []
const maxEntries = portableTierMaxEntries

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
  ctx.fillText(title, 18, 38, canvas.width - 36)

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
  const filename = title.normalize('NFD').replace(/\p{M}/gu, '')
    .toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '')
  link.download = `${filename || 'gamertoollab-tier-list'}.png`
  link.href = url
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 30_000)
}

export function TierList() {
  const { language, t } = useLanguage()
  const templates = illustratedTierTemplates(language)
  const [library, setLibrary] = useState<SavedList[]>([])
  const [reading, setReading] = useState(true)
  const [writing, setWriting] = useState(false)
  const [readError, setReadError] = useState(false)
  const [current, setCurrent] = useState<SavedList>()
  const [title, setTitle] = useState('')
  const [entries, setEntries] = useState(emptyEntries)
  const [label, setLabel] = useState('')
  const [file, setFile] = useState<File>()
  const [fileInputKey, setFileInputKey] = useState(0)
  const [feedback, setFeedback] = useState('')
  const [adding, setAdding] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [topNineSession, setTopNineSession] = useState(0)

  const { board, drag, start, move, finish } = useTierDrag((entry, rank) => {
    setEntryRank(entry.id, rank)
    const destination = rank === 'pending' ? t('À classer') : t('Rang {id}', { id: rank })
    setFeedback(t('{name} déplacé vers {rank}.', { name: entry.label, rank: destination }))
  })

  const changed = title !== (current?.title ?? '') || entries !== (current?.entries ?? emptyEntries)
  const canSwitch = !writing && !adding && !drag

  useEffect(() => {
    let active = true
    void readTierLists().then(
      (lists) => { if (active) setLibrary(lists) },
      () => { if (active) setReadError(true) },
    ).finally(() => { if (active) setReading(false) })
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!changed && !label && !file) return
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = true
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [changed, label, file])

  function open(list?: SavedList, draft?: (typeof templates)[number]) {
    if (list && list.id === current?.id) return
    if ((changed || label || file) && !window.confirm(t('Abandonner les modifications en cours ?'))) return
    setCurrent(list)
    setTitle(draft?.title ?? list?.title ?? '')
    setEntries(draft ? draft.entries() : list?.entries ?? emptyEntries)
    setLabel('')
    setFile(undefined)
    setFileInputKey((key) => key + 1)
    setFeedback(list ? t('« {title} » ouverte.', { title: list.title }) : '')
    setTopNineSession((version) => version + 1)
  }

  async function save() {
    const name = title.trim()
    if (!name || reading || !canSwitch) return
    const list = { id: current?.id ?? crypto.randomUUID(), title: name, entries, updatedAt: Date.now() }
    setWriting(true)
    try {
      await saveTierList(list)
      setLibrary((lists) => [list, ...lists.filter((item) => item.id !== list.id)])
      setCurrent(list)
      setTitle((value) => value === title ? name : value)
      setFeedback(t('« {title} » sauvegardée.', { title: name }))
    } catch {
      setFeedback(t('Sauvegarde impossible. Vérifie l’espace disponible dans ton navigateur.'))
    } finally {
      setWriting(false)
    }
  }

  async function remove(list: SavedList) {
    if (!canSwitch || !window.confirm(t('Supprimer définitivement « {title} » ?', { title: list.title }))) return
    setWriting(true)
    try {
      await deleteTierList(list.id)
      setLibrary((lists) => lists.filter((item) => item.id !== list.id))
      if (current?.id === list.id) {
        setCurrent(undefined)
        if (!changed && !label && !file) {
          setTitle('')
          setEntries(emptyEntries)
        }
      }
      setFeedback(t('« {title} » supprimée.', { title: list.title }))
    } catch {
      setFeedback(t('Impossible de supprimer cette tier list.'))
    } finally {
      setWriting(false)
    }
  }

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
      await exportRanking(entries, title.trim() || t('Ma tier list · GamerToolLab'))
      setFeedback(t("Image PNG prête."))
    } catch {
      setFeedback(t("Impossible d’exporter le classement."))
    } finally {
      setExporting(false)
    }
  }

  function downloadPortable() {
    try {
      const transfer = serializeTierTransfer(title.trim() || t('Ma tier list · GamerToolLab'), entries)
      const url = URL.createObjectURL(new Blob([transfer.text], { type: 'application/json' }))
      const link = document.createElement('a')
      link.href = url
      link.download = 'gamertoollab-tier-list.json'
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 30_000)
      setFeedback(transfer.omittedImages > 0
        ? t('Fichier JSON prêt. Images non compatibles ignorées : {count}.', { count: transfer.omittedImages })
        : t('Fichier JSON prêt.'))
    } catch {
      setFeedback(t('Impossible de créer le fichier JSON.'))
    }
  }

  async function importPortable(transferFile: File) {
    if (!canSwitch) return
    if (transferFile.size > maxTierTransferBytes) {
      setFeedback(t('Ce fichier dépasse la limite de 65 Mo.'))
      return
    }
    setWriting(true)
    try {
      const imported = parseTierTransfer(await transferFile.text())
      if ((changed || label || file) && !window.confirm(t('Abandonner les modifications en cours ?'))) return
      setCurrent(undefined)
      setTopNineSession((version) => version + 1)
      setTitle(imported.title)
      setEntries(imported.entries.map((entry) => ({ ...entry, id: crypto.randomUUID() })))
      setLabel('')
      setFile(undefined)
      setFileInputKey((key) => key + 1)
      setFeedback(t('« {title} » importée comme nouvelle liste. Sauvegarde-la pour la conserver.', { title: imported.title }))
    } catch {
      setFeedback(t('Ce fichier JSON ne contient pas une tier list GamerToolLab compatible.'))
    } finally {
      setWriting(false)
    }
  }

  function setEntryRank(id: string, rank: Rank) {
    setEntries((items) => items.map((item) => item.id === id ? { ...item, rank } : item))
  }

  function renderEntries(rank: Rank) {
    return entries.filter((entry) => entry.rank === rank).map((entry) => (
      <li className="tier-entry" key={entry.id} data-dragging={drag?.entry.id === entry.id || undefined}>
        <div
          className="tier-entry-handle"
          onPointerDown={(event) => { if (!writing) start(event, entry) }}
          onPointerMove={move}
          onPointerUp={(event) => finish(event, true)}
          onPointerCancel={(event) => finish(event)}
          onLostPointerCapture={(event) => finish(event)}
        >
          {entry.image && <img src={entry.image} alt="" width={100} height={56} draggable={false} />}
          <strong>{entry.label}</strong>
        </div>
        <select aria-label={t("Rang de {label}", { label: entry.label })} value={entry.rank} onChange={(event) =>
          setEntryRank(entry.id, event.target.value as Rank)
        }>
          <option value="pending">{t("À classer")}</option>
          {tiers.map((tier) => <option key={tier.id} value={tier.id}>{tier.id}</option>)}
        </select>
        <div className="tier-actions">
          {rank !== 'pending' && (
            <button type="button" className="button" aria-label={t("Retirer {name} du classement", { name: entry.label })} onClick={() => {
              setEntryRank(entry.id, 'pending')
              setFeedback(t("{name} est de nouveau à classer.", { name: entry.label }))
            }}>{t("Retirer")}</button>
          )}
          <button type="button" className="button" aria-label={t("Effacer {name} de la tier list", { name: entry.label })} onClick={() => {
            setEntries((items) => items.filter((item) => item.id !== entry.id))
            setFeedback(t("{name} a été effacé de la tier list.", { name: entry.label }))
          }}>{t("Effacer")}</button>
        </div>
      </li>
    ))
  }

  return (
    <section className="panel" aria-label={t("Créateur de tier lists")}>
      <section className="tier-library" aria-labelledby="illustrated-tier-templates">
        <h2 id="illustrated-tier-templates">{t('Modèles illustrés')}</h2>
        <p>{t('Chaque modèle ouvre une nouvelle liste sans modifier tes listes sauvegardées.')}</p>
        <div className="tool-grid">
          {templates.map((template) => (
            <article key={template.id} className="tool-card">
              <h3>{template.title}</h3>
              <p>{t('{count} cartes illustrées', { count: template.count })}</p>
              <button type="button" className="button" disabled={!canSwitch}
                onClick={() => open(undefined, template)} aria-label={t('Ouvrir le modèle {title}', { title: template.title })}>
                {t('Ouvrir le modèle')}
              </button>
            </article>
          ))}
        </div>
      </section>
      <section className="tier-library">
        <h2>{t('Mes tier lists sauvegardées')}</h2>
        <p>{t('Tes listes et leurs images sont stockées dans ce navigateur.')}</p>
        <button type="button" className="button" disabled={!canSwitch} onClick={() => open()}>
          {t('Nouvelle tier list')}
        </button>
        {reading && <p>{t('Chargement de tes tier lists…')}</p>}
        {readError && <p role="alert">{t('Impossible de lire tes tier lists sauvegardées.')}</p>}
        {!reading && !readError && library.length === 0 && <p>{t('Aucune tier list sauvegardée.')}</p>}
        {library.length > 0 && (
          <ul className="results">
            {library.map((list) => (
              <li key={list.id}>
                <strong>{list.title}</strong>
                <div className="tier-actions">
                  <button type="button" className="button" disabled={!canSwitch || list.id === current?.id} onClick={() => open(list)} aria-label={t('Ouvrir {title}', { title: list.title })}>
                    {list.id === current?.id ? t('Ouverte') : t('Ouvrir')}
                  </button>
                  <button type="button" className="button" disabled={!canSwitch} onClick={() => void remove(list)} aria-label={t('Supprimer {title}', { title: list.title })}>
                    {t('Supprimer')}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
      <TierListPortable canExport={!!title.trim() || entries.length > 0} importing={writing} disabled={!canSwitch} onExport={downloadPortable} onImport={(file) => void importPortable(file)} />
      <fieldset ref={board} disabled={writing}>
        <form className="tier-title" onSubmit={(event) => { event.preventDefault(); void save() }}>
          <label>{t('Titre de la tier list')}
            <input required maxLength={80} placeholder={t('Ex. Mes jeux Switch préférés')} value={title} onChange={(event) => setTitle(event.target.value)} />
          </label>
          <button type="submit" className="button primary" disabled={!title.trim() || !changed || reading || !canSwitch}>
            {t('Sauvegarder la tier list')}
          </button>
        </form>
        <form onSubmit={(event) => { event.preventDefault(); void addEntry() }}>
          <div className="fields">
            <label>{t("Élément à classer")}
              <input required maxLength={40} placeholder={t("Ex. Mon jeu préféré")} value={label} onChange={(event) => setLabel(event.target.value)} />
            </label>
            <label>{t("Image (facultative, 2 Mo max.)")}
              <input key={fileInputKey} type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => setFile(event.target.files?.[0])} />
            </label>
          </div>
          <button className="button primary" disabled={adding || writing || entries.length >= maxEntries}>{t("Ajouter")}</button>
        </form>
        {entries.length >= maxEntries && <p>{t('Le classement peut contenir jusqu’à {count} éléments.', { count: maxEntries })}</p>}
        {entries.length > 0 && <p>{t('Glisse une image ou son nom vers un rang. Tu peux aussi utiliser le menu de rang sur chaque carte.')}</p>}
        <div className="tier-board">
          {tiers.map((tier) => (
            <section
              className="tier-row"
              key={tier.id}
              aria-label={t("Rang {id}", { id: tier.id })}
              data-tier-drop={tier.id}
              data-drop-active={drag?.over === tier.id || undefined}
            >
              <h2 style={{ backgroundColor: tier.color }}>{tier.id}</h2>
              <ul>{renderEntries(tier.id)}</ul>
            </section>
          ))}
        </div>
        {entries.length > 0 && (
          <section className="pending" aria-label={t("À classer")} data-tier-drop="pending" data-drop-active={drag?.over === 'pending' || undefined}>
            <h2>{t("À classer")}</h2>
            <ul>{renderEntries('pending')}</ul>
          </section>
        )}
        <button type="button" className="button" disabled={exporting || !entries.some((entry) => entry.rank !== 'pending')} onClick={() => void download()}>
          {t("Exporter le classement en PNG")}
        </button>
      </fieldset>
      <TierListDuel entries={entries} />
      {drag && (
        <div className="tier-entry tier-drag-preview" aria-hidden="true" style={{ left: drag.x, top: drag.y }}>
          {drag.entry.image && <img src={drag.entry.image} alt="" width={100} height={56} draggable={false} />}
          <strong>{drag.entry.label}</strong>
        </div>
      )}
      <TierTopNine key={topNineSession} entries={entries} title={title} />
      <p role="status">{feedback}</p>
    </section>
  )
}
