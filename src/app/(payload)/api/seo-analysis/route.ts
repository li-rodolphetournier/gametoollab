import config from '@payload-config'
import { getPayload } from 'payload'
import { fetchSeoData, type ProviderRequest } from '../../../../tools/dataforseo'
import { seoMarkets, targetHost, type SeoMarket } from '../../../../tools/seo-analysis'

export const runtime = 'nodejs'

function error(code: string, status: number) {
  return Response.json({ error: code }, { status })
}

export async function POST(request: Request) {
  if (request.headers.get('sec-fetch-site') === 'cross-site') return error('forbidden', 403)
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: request.headers, canSetHeaders: false })
  if (user?.role !== 'admin') return error('forbidden', 403)

  const login = process.env.DATAFORSEO_LOGIN
  const password = process.env.DATAFORSEO_PASSWORD
  if (!login || !password) return error('unconfigured', 503)

  const input: unknown = await request.json().catch(() => null)
  if (!input || typeof input !== 'object') return error('invalid', 400)
  const data = input as Record<string, unknown>
  let query: ProviderRequest

  if (data.kind === 'serp' || data.kind === 'suggestions') {
    const keyword = typeof data.keyword === 'string' ? data.keyword.trim() : ''
    if (!keyword || keyword.length > 180 || typeof data.market !== 'string' || !Object.hasOwn(seoMarkets, data.market)) {
      return error('invalid', 400)
    }
    const market = seoMarkets[data.market as SeoMarket]
    query = { kind: data.kind, keyword, location: market.location, language: market.language }
  } else if (data.kind === 'backlinks') {
    const target = typeof data.target === 'string' ? targetHost(data.target) : ''
    if (!target || (data.status !== 'live' && data.status !== 'lost')) return error('invalid', 400)
    query = { kind: 'backlinks', target, status: data.status }
  } else if (data.kind === 'ranks') {
    if (!Array.isArray(data.hosts) || data.hosts.length === 0 || data.hosts.length > 10) return error('invalid', 400)
    const hosts = data.hosts.map((host: unknown) => typeof host === 'string' ? targetHost(host) : '')
    if (hosts.some((host) => !host)) return error('invalid', 400)
    query = { kind: 'ranks', hosts: [...new Set(hosts)] }
  } else {
    return error('invalid', 400)
  }

  try {
    const credentials = Buffer.from(`${login}:${password}`).toString('base64')
    return Response.json(await fetchSeoData(query, `Basic ${credentials}`))
  } catch {
    return error('provider', 502)
  }
}
