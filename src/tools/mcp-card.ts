import { siteUrl } from './routes'

export function mcpServerCard() {
  return {
    $schema: 'https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json',
    name: 'com.gamertoollab/catalog',
    version: '0.1.0',
    title: 'GamerToolLab catalog',
    description: 'Read-only discovery of published gaming tools on GamerToolLab.',
    websiteUrl: siteUrl.href,
    remotes: [{ type: 'streamable-http', url: new URL('/mcp', siteUrl).href,
      supportedProtocolVersions: ['2025-11-25', '2025-06-18'] }],
  }
}

export function mcpServerCardResponse() {
  return Response.json(mcpServerCard(), { headers: {
    'Content-Type': 'application/mcp-server-card+json',
    'Access-Control-Allow-Origin': '*',
    'Cache-Control': 'public, max-age=3600',
  } })
}
