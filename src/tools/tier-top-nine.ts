import type { Entry, Rank } from './tier-list-storage'

export const topNineSize = 9
export type TopNineSlots = (string | null)[]

const rankOrder: Rank[] = ['S', 'A', 'B', 'C', 'D']

export function initialTopNine(entries: readonly Entry[]): TopNineSlots {
  const rankedIds = rankOrder.flatMap((rank) => entries.filter((entry) => entry.rank === rank).map((entry) => entry.id))
  return Array.from({ length: topNineSize }, (_, index) => rankedIds[index] ?? null)
}

export function visibleTopNine(slots: readonly (string | null)[], entries: readonly Entry[]): TopNineSlots {
  const ids = new Set(entries.map(({ id }) => id))
  return Array.from({ length: topNineSize }, (_, index) => {
    const id = slots[index]
    return id !== null && id !== undefined && ids.has(id) ? id : null
  })
}

export function placeInTopNine(slots: readonly (string | null)[], index: number, id: string | null): TopNineSlots {
  const next = [...slots]
  if (!Number.isInteger(index) || index < 0 || index >= slots.length || slots[index] === id) return next
  const previous = id === null ? -1 : slots.indexOf(id)
  if (previous !== -1) next[previous] = slots[index]
  next[index] = id
  return next
}

export function topNineFilename(title: string): string {
  const slug = title.normalize('NFD').replace(/\p{M}/gu, '')
    .toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').slice(0, 60)
  return `${slug ? slug + '-' : ''}top-9.png`
}

async function decodeImage(source: string): Promise<HTMLImageElement | undefined> {
  const image = new Image()
  image.src = source
  try {
    await image.decode()
    return image.naturalWidth && image.naturalHeight ? image : undefined
  } catch {
    return undefined
  }
}

function labelLines(ctx: CanvasRenderingContext2D, text: string, width: number) {
  const points = Array.from(text)
  const lines: string[] = []
  let line = ''
  for (const point of points) {
    if (line && ctx.measureText(line + point).width > width) {
      lines.push(line.trimEnd())
      if (lines.length === 2) {
        while (line && ctx.measureText(line + '…').width > width) line = Array.from(line).slice(0, -1).join('')
        lines[1] = line.trimEnd() + '…'
        return lines
      }
      line = point.trimStart()
    } else {
      line += point
    }
  }
  if (line) lines.push(line)
  return lines
}

export async function makeTopNinePng(slots: readonly (Entry | undefined)[], title: string, emptyLabel: string): Promise<Blob> {
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 1160
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas unavailable')
  const images = await Promise.all(slots.map((entry) => entry?.image ? decodeImage(entry.image) : undefined))
  ctx.fillStyle = '#071221'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.fillStyle = '#f4faff'
  ctx.font = 'bold 42px sans-serif'
  ctx.fillText(title, 36, 68, 1008)
  for (let index = 0; index < topNineSize; index++) {
    const entry = slots[index]
    const img = images[index]
    const x = 36 + (index % 3) * 342
    const y = 116 + Math.floor(index / 3) * 342
    ctx.fillStyle = '#101f34'
    ctx.fillRect(x, y, 324, 324)
    ctx.fillStyle = '#70d5ff'
    ctx.fillRect(x + 16, y + 16, 48, 48)
    ctx.fillStyle = '#041425'
    ctx.font = 'bold 26px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(String(index + 1), x + 40, y + 50)
    if (img) {
      const scale = Math.min(276 / img.naturalWidth, 172 / img.naturalHeight)
      const width = img.naturalWidth * scale
      const height = img.naturalHeight * scale
      ctx.drawImage(img, x + (324 - width) / 2, y + 72 + (172 - height) / 2, width, height)
    }
    ctx.fillStyle = entry ? '#f4faff' : '#becfe4'
    ctx.font = `${entry ? 'bold ' : ''}25px sans-serif`
    const lines = labelLines(ctx, entry?.label ?? emptyLabel, 280)
    const baseline = img ? 272 : 164
    lines.forEach((line, lineIndex) => ctx.fillText(line, x + 162, y + baseline + lineIndex * 30, 280))
    ctx.textAlign = 'start'
  }
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
  if (!blob) throw new Error('PNG unavailable')
  return blob
}
