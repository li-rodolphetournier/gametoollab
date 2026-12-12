import { siteUrl } from '../../../tools/routes'

export function GET() {
  return Response.json({
    specVersion: '1.0',
    entries: [{
      identifier: 'urn:air:gamertoollab.com:mcp:catalog',
      type: 'application/mcp-server-card+json',
      url: new URL('/mcp/server-card', siteUrl).href,
    }],
  }, { headers: {
    'Content-Type': 'application/ai-catalog+json',
    'Access-Control-Allow-Origin': '*',
    'Cache-Control': 'public, max-age=3600',
  } })
}
