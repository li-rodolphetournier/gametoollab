import type { Entry, Rank, TierRow } from './tier-list-storage'

export const defaultRows: TierRow[] = [
  { id: 'S', label: 'S', color: '#f48187' },
  { id: 'A', label: 'A', color: '#ffac81' },
  { id: 'B', label: 'B', color: '#ffd17d' },
  { id: 'C', label: 'C', color: '#e5e58f' },
  { id: 'D', label: 'D', color: '#a8dc99' },
]

export const maxRows = 10
export const maxEntries = 24
export const maxLabelLength = 40
export const imageTypes = ['image/png', 'image/jpeg', 'image/webp']
export const maxImageBytes = 2 * 1024 * 1024

export function isTierImage(file: { type: string; size: number }) {
  return imageTypes.includes(file.type) && file.size > 0 && file.size <= maxImageBytes
}

export function textCardLabels(text: string) {
  return text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean)
}

export function rowTextColor(hex: string) {
  const values = [1, 3, 5].map((offset) => parseInt(hex.slice(offset, offset + 2), 16) / 255)
  const [r, g, b] = values.map((value) => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4)
  return .2126 * r + .7152 * g + .0722 * b > .179 ? '#000000' : '#ffffff'
}

export function moveRow(rows: TierRow[], id: string, delta: -1 | 1) {
  const index = rows.findIndex((row) => row.id === id)
  const next = index + delta
  if (index < 0 || next < 0 || next >= rows.length) return rows
  const updated = [...rows]
  ;[updated[index], updated[next]] = [updated[next]!, updated[index]!]
  return updated
}

export function removeRowEntries(entries: Entry[], rank: Rank) {
  if (!entries.some((entry) => entry.rank === rank)) return entries
  return entries.map((entry) => entry.rank === rank ? { ...entry, rank: 'pending' } : entry)
}

export function placeEntry(entries: Entry[], id: string, rank: Rank, targetId?: string, after = false) {
  const source = entries.find((entry) => entry.id === id)
  if (!source || id === targetId || (source.rank === rank && !targetId)) return entries
  const rest = entries.filter((entry) => entry.id !== id)
  const targetIndex = targetId ? rest.findIndex((entry) => entry.id === targetId && entry.rank === rank) : -1
  const next = source.rank === rank ? source : { ...source, rank }
  if (targetIndex < 0) return [...rest, next]
  rest.splice(targetIndex + Number(after), 0, next)
  return rest
}
