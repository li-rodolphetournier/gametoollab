import { numericMetric, targetHost, webUrl, type Backlink, type KeywordMetrics, type SerpResult } from './seo-analysis'

export type ProviderRequest =
  | { kind: 'serp' | 'suggestions'; keyword: string; location: number; language: string }
  | { kind: 'ranks'; hosts: string[] }
  | { kind: 'backlinks'; target: string; status: 'live' | 'lost' }

type ProviderResult = { items?: unknown[] | null; total_count?: number }
type ProviderResponse = {
  status_code?: number
  tasks?: Array<{ status_code?: number; result?: ProviderResult[] | null }>
}

export function googleRows(items: unknown[] = []): SerpResult[] {
  const rows: SerpResult[] = []
  for (const raw of items) {
    if (!raw || typeof raw !== 'object') continue
    const item = raw as Record<string, unknown>
    const url = webUrl(item.url)
    const rank = Number(item.rank_group)
    if (item.type !== 'organic' || !url || typeof item.title !== 'string'
      || !Number.isInteger(rank) || rank < 1 || rank > 10) continue
    rows.push({
      title: item.title.slice(0, 280), url: url.href,
      snippet: typeof item.description === 'string' ? item.description.slice(0, 500) : '',
      rank,
    })
  }
  return rows.sort((a, b) => a.rank - b.rank)
}

export function backlinkRows(items: unknown[] = []): Backlink[] {
  return items.slice(0, 100).flatMap((raw): Backlink[] => {
    if (!raw || typeof raw !== 'object') return []
    const item = raw as Record<string, unknown>
    const source = webUrl(item.url_from)
    const target = webUrl(item.url_to)
    if (!source || !target) return []
    return [{
      source: source.href, target: target.href,
      anchor: typeof item.anchor === 'string' ? item.anchor.slice(0, 250) : '',
      follow: typeof item.dofollow === 'boolean' ? item.dofollow : null,
      status: item.is_lost === true ? 'lost' : item.is_lost === false ? 'live' : 'unknown',
    }]
  })
}

function object(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {}
}

export function keywordRows(items: unknown[] = []): KeywordMetrics[] {
  return items.slice(0, 100).flatMap((raw) => {
    const row = object(raw)
    const keyword = object(row.keyword_data ?? row)
    const info = object(keyword.keyword_info)
    const properties = object(keyword.keyword_properties)
    if (typeof keyword.keyword !== 'string' || !keyword.keyword.trim()) return []
    return [{
      keyword: keyword.keyword.slice(0, 180),
      volume: numericMetric(info.search_volume),
      cpc: numericMetric(info.cpc),
      difficulty: numericMetric(properties.keyword_difficulty),
    }]
  })
}

function providerSettings(request: ProviderRequest) {
  switch (request.kind) {
    case 'serp':
      return {
        path: '/v3/serp/google/organic/live/advanced',
        task: { keyword: request.keyword, location_code: request.location, language_code: request.language, depth: 10 },
      }
    case 'suggestions':
      return {
        path: '/v3/dataforseo_labs/google/keyword_suggestions/live',
        task: { keyword: request.keyword, location_code: request.location, language_code: request.language, limit: 100 },
      }
    case 'backlinks':
      return {
        path: '/v3/backlinks/backlinks/live',
        task: { target: request.target, backlinks_status_type: request.status, mode: 'as_is', limit: 100 },
      }
    case 'ranks':
      return { path: '/v3/backlinks/bulk_ranks/live', task: { targets: request.hosts } }
  }
}

export async function fetchSeoData(request: ProviderRequest, authorization: string) {
  const settings = providerSettings(request)
  const response = await fetch(`https://api.dataforseo.com${settings.path}`, {
    method: 'POST',
    headers: { Authorization: authorization, 'Content-Type': 'application/json' },
    body: JSON.stringify([settings.task]),
    cache: 'no-store',
    signal: AbortSignal.timeout(15_000),
    redirect: 'error',
  })

  if (!response.ok) throw new Error('SEO provider failed')
  const data = await response.json() as ProviderResponse
  const task = data.tasks?.[0]
  if (data.status_code !== 20000 || task?.status_code !== 20000) throw new Error('SEO task failed')

  const result = task.result?.[0]
  const items = result?.items ?? []
  if (request.kind === 'serp') return { kind: 'serp', results: googleRows(items) }
  if (request.kind === 'suggestions') return { kind: 'suggestions', results: keywordRows(items) }
  if (request.kind === 'backlinks') return { kind: 'backlinks', results: backlinkRows(items), total: result?.total_count ?? null }

  const ranks = items.flatMap((raw) => {
    const row = object(raw)
    const host = typeof row.target === 'string' ? targetHost(row.target) : ''
    const rank = numericMetric(row.rank)
    return host && rank !== null && rank <= 1000 ? [{ host, rank }] : []
  })
  return { kind: 'ranks', results: ranks }
}
