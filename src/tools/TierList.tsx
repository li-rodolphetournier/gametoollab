'use client'

import { useLanguage } from './LanguageProvider'

import { useEffect, useState } from 'react'
import { deleteTierList, readTierLists, saveTierList, type Entry, type Rank, type SavedList, type TierRow } from './tier-list-storage'
import { defaultRows, imageTypes, isTierImage, maxEntries, maxLabelLength, maxRows, moveRow, placeEntry, removeRowEntries, rowTextColor, textCardLabels } from './tier-board'
import { useTierDrag } from './use-tier-drag'
import { genreTemplate } from './tier-template-genres'

const emptyEntries: Entry[] = []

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

async function exportRanking(entries: Entry[], title: string, tiers: TierRow[]) {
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
    ctx.fillStyle = rowTextColor(row.color)
    ctx.font = row.label.length <= 2 ? 'bold 27px sans-serif' : 'bold 17px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(row.label, 40, y + 54, 50)
    ctx.textAlign = 'start'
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
  const template = genreTemplate(language)
  const [library, setLibrary] = useState<SavedList[]>([])
  const [reading, setReading] = useState(true)
  const [writing, setWriting] = useState(false)
  const [readError, setReadError] = useState(false)
  const [current, setCurrent] = useState<SavedList>()
  const [title, setTitle] = useState('')
  const [entries, setEntries] = useState(emptyEntries)
  const [rows, setRows] = useState(defaultRows)
  const [bulkText, setBulkText] = useState('')
  const [label, setLabel] = useState('')
  const [file, setFile] = useState<File>()
  const [fileInputKey, setFileInputKey] = useState(0)
  const [feedback, setFeedback] = useState('')
  const [adding, setAdding] = useState(false)
  const [exporting, setExporting] = useState(false)

  const { board, drag, start, move, finish } = useTierDrag((entry, target) => {
    setEntries((items) => placeEntry(items, entry.id, target.rank, target.card, target.after))
    const row = rows.find((item) => item.id === target.rank)
    const destination = row ? t('Rang {id}', { id: row.label }) : t('À classer')
    setFeedback(t('{name} déplacé vers {rank}.', { name: entry.label, rank: destination }))
  })

  const changed = title !== (current?.title ?? '') || entries !== (current?.entries ?? emptyEntries) || rows !== (current?.rows ?? defaultRows)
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
    if (!changed && !label && !file && !bulkText) return
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = true
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [changed, label, file, bulkText])

  function open(list?: SavedList, draft?: ReturnType<typeof genreTemplate>) {
    if (list && list.id === current?.id) return
    if ((changed || label || file || bulkText) && !window.confirm(t('Abandonner les modifications en cours ?'))) return
    setCurrent(list)
    setTitle(draft?.title ?? list?.title ?? '')
    setEntries(draft ? draft.entries() : list?.entries ?? emptyEntries)
    setRows(list?.rows ?? defaultRows)
    setBulkText('')
    setLabel('')
    setFile(undefined)
    setFileInputKey((key) => key + 1)
    setFeedback(list ? t('« {title} » ouverte.', { title: list.title }) : '')
  }

  async function save() {
    const name = title.trim()
    if (!name || reading || !canSwitch) return
    const list = { id: current?.id ?? crypto.randomUUID(), title: name, entries, rows, updatedAt: Date.now() }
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
        if (!changed && !label && !file && !bulkText) {
          setTitle('')
          setEntries(emptyEntries)
          setRows(defaultRows)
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
    if (file && !isTierImage(file)) {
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
      await exportRanking(entries, title.trim() || t('Ma tier list · GamerToolLab'), rows)
      setFeedback(t("Image PNG prête."))
    } catch {
      setFeedback(t("Impossible d’exporter le classement."))
    } finally {
      setExporting(false)
    }
  }

  function setEntryRank(id: string, rank: Rank) {
    setEntries((items) => placeEntry(items, id, rank))
  }

  function editRow(id: string, changes: Partial<Pick<TierRow, 'label' | 'color'>>) {
    setRows((currentRows) => currentRows.map((row) => row.id === id ? { ...row, ...changes } : row))
  }

  function addRow() {
    if (rows.length >= maxRows) return
    const id = crypto.randomUUID()
    const label = t('Rang {id}', { id: rows.length + 1 })
    setRows((currentRows) => [...currentRows, { id, label, color: '#b0b8d0' }])
  }

  function deleteRow(row: TierRow) {
    if (rows.length <= 1 || !window.confirm(t('Supprimer ce rang ? Ses cartes retourneront dans « À classer ».'))) return
    setRows((currentRows) => currentRows.filter((item) => item.id !== row.id))
    setEntries((items) => removeRowEntries(items, row.id))
    setFeedback(t('Rang supprimé. Les cartes restent disponibles.'))
  }

  function addTexts() {
    const labels = textCardLabels(bulkText)
    const available = maxEntries - entries.length
    if (!labels.length || !available) return
    if (labels.length > available) {
      setFeedback(t('Il reste {count} places. Réduis le nombre de lignes avant de les ajouter.', { count: available }))
      return
    }
    if (labels.some((name) => name.length > maxLabelLength)) {
      setFeedback(t('Chaque nom doit contenir 40 caractères au maximum.'))
      return
    }
    const cards: Entry[] = labels.map((name) => ({ id: crypto.randomUUID(), label: name, rank: 'pending' }))
    setEntries((items) => [...items, ...cards])
    setBulkText('')
    setFeedback(t('{count} cartes ajoutées.', { count: cards.length }))
  }

  async function addImages(files: File[]) {
    if (!files.length || !canSwitch) return
    const available = maxEntries - entries.length
    setAdding(true)
    try {
      const cards: Entry[] = []
      const rejected: string[] = []
      const overflow: string[] = []
      for (const file of files) {
        if (!isTierImage(file)) { rejected.push(file.name); continue }
        if (cards.length >= available) { overflow.push(file.name); continue }
        try {
          const image = await readImage(file)
          const verification = new Image()
          verification.src = image
          await verification.decode()
          const name = file.name.replace(/\.[^.]+$/, '').trim().slice(0, maxLabelLength) || t('Image')
          cards.push({ id: crypto.randomUUID(), label: name, rank: 'pending', image })
        } catch { rejected.push(file.name) }
      }
      if (cards.length) setEntries((items) => [...items, ...cards])
      const names = (items: string[]) => items.slice(0, 3).join(', ') + (items.length > 3 ? '…' : '')
      setFeedback([
        t('{count} cartes ajoutées.', { count: cards.length }),
        rejected.length ? t('{count} fichiers refusés (type, taille ou lecture) : {names}.', { count: rejected.length, names: names(rejected) }) : '',
        overflow.length ? t('{count} fichiers au-delà de la capacité : {names}.', { count: overflow.length, names: names(overflow) }) : '',
      ].filter(Boolean).join(' '))
    } finally { setAdding(false) }
  }

  function renderEntries(rank: Rank) {
    return entries.filter((entry) => entry.rank === rank).map((entry, index, siblings) => (
      <li className="tier-entry" key={entry.id} data-tier-card={entry.id} data-dragging={drag?.entry.id === entry.id || undefined} data-insert={drag?.card === entry.id ? drag.after ? 'after' : 'before' : undefined}>
        <div
          className="tier-entry-handle"
          onPointerDown={(event) => { if (canSwitch) start(event, entry) }}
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
          {rows.map((row) => <option key={row.id} value={row.id}>{row.label}</option>)}
        </select>
        <div className="tier-actions">
          {siblings.length > 1 && <>
            <button type="button" className="button" disabled={index === 0} aria-label={t('{name} : déplacer avant', { name: entry.label })} onClick={() => setEntries((items) => placeEntry(items, entry.id, rank, siblings[index - 1]?.id))}>←</button>
            <button type="button" className="button" disabled={index === siblings.length - 1} aria-label={t('{name} : déplacer après', { name: entry.label })} onClick={() => setEntries((items) => placeEntry(items, entry.id, rank, siblings[index + 1]?.id, true))}>→</button>
          </>}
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
      <section className="tier-library" aria-label={t('Partir d’un modèle')}>
        <h2>{t('Partir d’un modèle')}</h2>
        <p><strong>{template.title}</strong> · {t('16 cartes illustrées, de l’action à la stratégie.')}</p>
        <button type="button" className="button" disabled={!canSwitch}
          onClick={() => open(undefined, template)}>{t('Ouvrir comme nouvelle liste')}</button>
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
      <fieldset ref={board} disabled={writing || adding}>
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
        <details className="tier-bulk">
          <summary>{t('Ajouter plusieurs cartes')}</summary>
          <div className="fields">
            <label>{t('Un nom par ligne')}
              <textarea rows={4} maxLength={1000} value={bulkText} onChange={(event) => setBulkText(event.target.value)} />
            </label>
            <button type="button" className="button" disabled={!bulkText.trim() || entries.length >= maxEntries} onClick={addTexts}>{t('Ajouter les noms')}</button>
            <label onDragOver={(event) => { if (event.dataTransfer.types.includes('Files')) event.preventDefault() }} onDrop={(event) => {
              event.preventDefault()
              if (entries.length < maxEntries) void addImages(Array.from(event.dataTransfer.files))
            }}>
              {t('Sélectionner ou déposer des images (2 Mo par fichier)')}
              <input type="file" multiple accept={imageTypes.join(',')} disabled={entries.length >= maxEntries} onChange={(event) => {
                const files = Array.from(event.target.files ?? [])
                event.target.value = ''
                void addImages(files)
              }} />
            </label>
            <p>{t('{count} places restantes.', { count: maxEntries - entries.length })}</p>
          </div>
        </details>
        <details className="tier-settings">
          <summary>{t('Personnaliser les rangs')}</summary>
          {rows.map((row, index) => (
            <div className="tier-row-settings" key={row.id}>
              <label>{t('Libellé du rang {id}', { id: index + 1 })}
                <input maxLength={24} value={row.label} onChange={(event) => editRow(row.id, { label: event.target.value })} onBlur={(event) => {
                  const value = event.target.value.trim() || t('Rang {id}', { id: index + 1 })
                  if (value !== row.label) editRow(row.id, { label: value })
                }} />
              </label>
              <label>{t('Couleur du rang {id}', { id: index + 1 })}
                <input type="color" value={row.color} onChange={(event) => editRow(row.id, { color: event.target.value })} />
              </label>
              <div className="tier-actions">
                <button type="button" className="button" disabled={index === 0} aria-label={t('Monter le rang {id}', { id: index + 1 })} onClick={() => setRows((items) => moveRow(items, row.id, -1))}>↑</button>
                <button type="button" className="button" disabled={index === rows.length - 1} aria-label={t('Descendre le rang {id}', { id: index + 1 })} onClick={() => setRows((items) => moveRow(items, row.id, 1))}>↓</button>
                <button type="button" className="button" disabled={rows.length <= 1} aria-label={t('Supprimer le rang {id}', { id: index + 1 })} onClick={() => deleteRow(row)}>{t('Supprimer')}</button>
              </div>
            </div>
          ))}
          <button type="button" className="button" disabled={rows.length >= maxRows} onClick={addRow}>{t('Ajouter un rang')}</button>
        </details>
        {entries.length >= maxEntries && <p>{t('Le classement peut contenir jusqu’à {count} éléments.', { count: maxEntries })}</p>}
        {entries.length > 0 && <p>{t('Glisse une image ou son nom vers un rang. Tu peux aussi utiliser le menu de rang sur chaque carte.')}</p>}
        <div className="tier-board">
          {rows.map((tier) => (
            <section
              className="tier-row"
              key={tier.id}
              aria-label={t("Rang {id}", { id: tier.label })}
              data-tier-drop={tier.id}
              data-drop-active={drag?.over === tier.id || undefined}
            >
              <h2 style={{ backgroundColor: tier.color, color: rowTextColor(tier.color) }}>{tier.label}</h2>
              <ul>{renderEntries(tier.id)}</ul>
              {entries.some((entry) => entry.rank === tier.id) && (
                <div className="tier-row-tools">
                  <button type="button" className="button" disabled={!canSwitch}
                    aria-label={t('Vider le rang {rank}', { rank: tier.label })}
                    onClick={() => {
                      setEntries((items) => removeRowEntries(items, tier.id))
                      setFeedback(t('Les cartes du rang {rank} sont de nouveau à classer.', { rank: tier.label }))
                    }}>
                    {t('Vider le rang')}
                  </button>
                </div>
              )}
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
      {drag && (
        <div className="tier-entry tier-drag-preview" aria-hidden="true" style={{ left: drag.x, top: drag.y }}>
          {drag.entry.image && <img src={drag.entry.image} alt="" width={100} height={56} draggable={false} />}
          <strong>{drag.entry.label}</strong>
        </div>
      )}
      <p role="status">{feedback}</p>
    </section>
  )
}
