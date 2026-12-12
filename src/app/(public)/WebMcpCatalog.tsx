'use client'

import { useEffect } from 'react'

type Tool = { title: string; description: string; url: string }
type ModelContext = {
  registerTool: (tool: {
    name: string
    description: string
    inputSchema: object
    execute: (input: { query: string }) => { content: Array<{ type: 'text'; text: string }> }
  }, options: { signal: AbortSignal }) => void | Promise<void>
}

export function WebMcpCatalog({ tools }: { tools: Tool[] }) {
  useEffect(() => {
    const context = (document as Document & { modelContext?: ModelContext }).modelContext
      ?? (navigator as Navigator & { modelContext?: ModelContext }).modelContext
    if (!context?.registerTool) return

    const controller = new AbortController()
    void Promise.resolve(context.registerTool({
      name: 'find_gaming_tool',
      description: 'Find published GamerToolLab gaming tools by name or purpose and return their URLs.',
      inputSchema: {
        type: 'object', properties: { query: { type: 'string', minLength: 1 } },
        required: ['query'], additionalProperties: false,
      },
      execute: ({ query }) => {
        const needle = typeof query === 'string' ? query.trim().toLocaleLowerCase() : ''
        const matches = needle ? tools.filter((tool) =>
          `${tool.title} ${tool.description}`.toLocaleLowerCase().includes(needle)).slice(0, 10) : []
        return { content: [{ type: 'text', text: JSON.stringify(matches) }] }
      },
    }, { signal: controller.signal })).catch(() => {})
    return () => controller.abort()
  }, [tools])

  return null
}
