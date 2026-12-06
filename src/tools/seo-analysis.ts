export type SerpResult = { url: string; title: string; snippet: string; rank: number }
export type Backlink = {
  source: string
  target: string
  anchor: string
  follow: boolean | null
  status: 'live' | 'lost' | 'unknown'
}

export const seoMarkets = {
  fr: { label: 'France · français', location: 2250, language: 'fr', google: 'fr' },
  ca: { label: 'Canada · français', location: 2124, language: 'fr', google: 'ca' },
  be: { label: 'Belgique · français', location: 2056, language: 'fr', google: 'be' },
  ch: { label: 'Suisse · français', location: 2756, language: 'fr', google: 'ch' },
  gb: { label: 'Royaume-Uni · anglais', location: 2826, language: 'en', google: 'gb' },
  us: { label: 'États-Unis · anglais', location: 2840, language: 'en', google: 'us' },
} as const

export type SeoMarket = keyof typeof seoMarkets
const stopwords = new Set('avec aux dans des du de en et la le les pour que sur un une the and with for to of in on a an'.split(' '))
const forums = ['reddit.com', 'quora.com', 'stackexchange.com', 'stackoverflow.com', 'forums.jeuxonline.info']

export function webUrl(value: unknown) {
  if (typeof value !== 'string' || value.length > 2000) return null
  try {
    const url = new URL(value.trim())
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) return null
    url.hash = ''
    return url
  } catch {
    return null
  }
}

export function hostName(url: URL) {
  return url.hostname.toLowerCase().replace(/^www\./, '').replace(/\.$/, '')
}

export function targetHost(value: string) {
  const clean = value.trim()
  const url = webUrl(clean.includes('://') ? clean : `https://${clean}`)
  if (!url || url.port || url.search || url.pathname !== '/') return ''
  const host = hostName(url)
  return host.length <= 253 && /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(host) ? host : ''
}

function parts(line: string) {
  return line.split(line.includes('\t') ? '\t' : /\s+\|\s+/).map((part) => part.trim())
}

export function parseSerp(text: string): SerpResult[] {
  const rows: SerpResult[] = []
  const seen = new Set<string>()
  for (const line of text.split(/\r?\n/)) {
    const [title, link, snippet = ''] = parts(line)
    const url = webUrl(link)
    if (!title || !url || seen.has(url.href)) continue
    seen.add(url.href)
    rows.push({ title: title.slice(0, 280), url: url.href, snippet: snippet.slice(0, 500), rank: rows.length + 1 })
    if (rows.length === 10) break
  }
  return rows
}

export function parseBacklinks(text: string): Backlink[] {
  const rows: Backlink[] = []
  const seen = new Set<string>()
  for (const line of text.split(/\r?\n/)) {
    const [source, target, anchor = '', attribute = '', state = ''] = parts(line)
    const from = webUrl(source)
    const to = webUrl(target)
    if (!from || !to) continue
    const key = JSON.stringify([from.href, to.href, anchor])
    if (seen.has(key)) continue
    seen.add(key)
    const rel = attribute.toLowerCase().split(/\s+/)
    const status = state.toLowerCase()
    rows.push({
      source: from.href, target: to.href, anchor: anchor.slice(0, 250),
      follow: rel.some((item) => ['nofollow', 'sponsored', 'ugc'].includes(item)) ? false
        : rel.some((item) => ['follow', 'dofollow'].includes(item)) ? true : null,
      status: ['lost', 'perdu'].includes(status) ? 'lost' : ['live', 'actif'].includes(status) ? 'live' : 'unknown',
    })
    if (rows.length === 100) break
  }
  return rows
}

function tokens(text: string) {
  return new Set(text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
    .split(/[^\p{L}\p{N}]+/u).filter((word) => word.length > 1 && !stopwords.has(word)))
}

export function analyzeResults(keyword: string, rows: SerpResult[], target: string) {
  const terms = [...tokens(keyword)]
  return rows.flatMap((row) => {
    const url = webUrl(row.url)
    if (!url) return []
    const host = hostName(url)
    const title = tokens(row.title)
    const matched = terms.filter((term) => title.has(term))
    return [{
      ...row,
      host,
      ownResult: Boolean(target && (host === target || host.endsWith(`.${target}`))),
      discussion: forums.some((forum) => host === forum || host.endsWith(`.${forum}`))
        || /\/(?:forums?|threads?|discussion)(?:\/|$)/i.test(url.pathname),
      incompleteTitle: terms.length > 0 && matched.length / terms.length < 0.6,
      matched: matched.length,
      terms: terms.length,
    }]
  })
}

export function mostCommon(values: string[]) {
  const counts = new Map<string, number>()
  for (const value of values) {
    if (value) counts.set(value, (counts.get(value) ?? 0) + 1)
  }
  return [...counts].sort((a, b) => b[1] - a[1]).slice(0, 5)
}

export function csvText(rows: Array<Array<string | number>>) {
  return '\uFEFF' + rows.map((row) => row.map((field) => {
    const value = String(field)
    const safe = /^[\s]*[=+@-]|^[\t\r\n]/.test(value) ? "'" + value : value
    return '"' + safe.replace(/"/g, '""') + '"'
  }).join(';')).join('\r\n')
}

export type KeywordMetrics = { keyword: string; volume: number | null; cpc: number | null; difficulty: number | null }

export function numericMetric(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : null
}

function importedNumber(raw: string | undefined) {
  return raw ? numericMetric(Number(raw.replace(/\s/g, '').replace(',', '.'))) : null
}

export function parseKeywords(text: string): KeywordMetrics[] {
  const found = new Map<string, KeywordMetrics>()
  for (const line of text.split(/\r?\n/)) {
    const [keyword, volume, cpc, difficulty] = parts(line)
    if (!keyword || keyword.length > 180 || found.has(keyword.toLowerCase())) continue
    const kd = importedNumber(difficulty)
    found.set(keyword.toLowerCase(), {
      keyword, volume: importedNumber(volume), cpc: importedNumber(cpc), difficulty: kd != null && kd <= 100 ? kd : null,
    })
    if (found.size === 100) break
  }
  return [...found.values()]
}

export function opportunityScore(rows: ReturnType<typeof analyzeResults>) {
  if (rows.length < 3) return null
  return Math.round(100 * rows.reduce((sum, row) =>
    sum + Number(row.incompleteTitle) * 2 + Number(row.discussion), 0) / (rows.length * 3))
}
