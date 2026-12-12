import { createMcpHandler, McpServer } from '@modelcontextprotocol/server'
import { z } from 'zod'
import { publishedTools } from '../../tools/public-catalog'
import { siteUrl, toolHref } from '../../tools/routes'
import { french } from '../../tools/site-languages'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const handler = createMcpHandler(() => {
  const server = new McpServer({ name: 'com.gamertoollab/catalog', version: '0.1.0' })
  server.registerTool('find_gaming_tools', {
    description: 'Find published GamerToolLab gaming tools and return their descriptions and URLs.',
    inputSchema: z.object({ query: z.string().max(100).optional() }),
  }, async ({ query }) => {
    const needle = query?.trim().toLocaleLowerCase()
    const tools = (await publishedTools(french))
      .filter((tool) => !needle || `${tool.title} ${tool.description}`.toLocaleLowerCase().includes(needle))
      .slice(0, 30)
      .map((tool) => ({ title: tool.title, description: tool.description,
        url: new URL(toolHref(tool, 'fr'), siteUrl).href }))
    return { content: [{ type: 'text', text: JSON.stringify(tools) }] }
  })
  return server
})

export const POST = (request: Request) => handler.fetch(request)
export const GET = (request: Request) => handler.fetch(request)
