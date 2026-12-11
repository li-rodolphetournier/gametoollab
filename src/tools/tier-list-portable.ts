import type { Entry, Rank } from './tier-list-storage'

const format = 'gamertoollab-tier-list'
const version = 1
export const portableTierMaxEntries = 24
const maxImageBytes = 2 * 1024 * 1024
// Accommodates 24 files of 2 MiB after base64 expansion, plus JSON overhead.
export const maxTierTransferBytes = 65 * 1024 * 1024

type PortableEntry = Pick<Entry, 'label' | 'rank' | 'image'>
type PortableBoard = { title: string; entries: PortableEntry[] }
const ranks: ReadonlySet<unknown> = new Set<Rank>(['S', 'A', 'B', 'C', 'D', 'pending'])

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function trimmed(value: unknown, maxLength: number): string {
  if (typeof value !== 'string' || value.length > maxLength || !value.trim()) throw new Error('Invalid text')
  return value.trim()
}

function validImage(image: unknown): image is string {
  if (typeof image !== 'string') return false
  const prefix = /^data:image\/(png|jpeg|webp);base64,/.exec(image)
  if (!prefix) return false
  const encoded = image.slice(prefix[0].length)
  if (!encoded.length || encoded.length % 4 !== 0 || encoded.length > Math.ceil(maxImageBytes / 3) * 4) return false
  const size = encoded.length / 4 * 3 - (encoded.endsWith('==') ? 2 : encoded.endsWith('=') ? 1 : 0)
  if (size > maxImageBytes || !/^[A-Za-z0-9+/]+={0,2}$/.test(encoded)) return false
  const header = atob(encoded.slice(0, 16))
  if (prefix[1] === 'png') return header.startsWith('\x89PNG\r\n\x1a\n')
  if (prefix[1] === 'jpeg') return header.startsWith('\xff\xd8\xff')
  return header.startsWith('RIFF') && header.slice(8, 12) === 'WEBP'
}

export function parseTierTransfer(raw: string): PortableBoard {
  if (raw.length > maxTierTransferBytes) throw new Error('File too large')
  const document: unknown = JSON.parse(raw)
  if (!record(document) || document.format !== format || document.version !== version) throw new Error('Unsupported file')
  const { board } = document
  if (!record(board) || !Array.isArray(board.entries) || board.entries.length > portableTierMaxEntries) throw new Error('Invalid board')
  return {
    title: trimmed(board.title, 80),
    entries: board.entries.map((entry: unknown): PortableEntry => {
      if (!record(entry) || !ranks.has(entry.rank)) throw new Error('Invalid entry')
      const valid = { label: trimmed(entry.label, 40), rank: entry.rank as Rank }
      if (entry.image === undefined) return valid
      if (!validImage(entry.image)) throw new Error('Unsafe image')
      return { ...valid, image: entry.image }
    }),
  }
}

export function serializeTierTransfer(title: string, entries: readonly Entry[]) {
  if (entries.length > portableTierMaxEntries) throw new Error('Too many entries')
  let omittedImages = 0
  const board: PortableBoard = {
    title: trimmed(title, 80),
    entries: entries.map(({ label, rank, image }) => {
      if (!ranks.has(rank)) throw new Error('Invalid rank')
      const safe = { label: trimmed(label, 40), rank }
      if (image === undefined) return safe
      if (validImage(image)) return { ...safe, image }
      omittedImages += 1
      return safe
    }),
  }
  return { text: JSON.stringify({ format, version, board }), omittedImages }
}
