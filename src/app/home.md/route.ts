import { informationHref } from '../../tools/information'
import { publishedTools } from '../../tools/public-catalog'
import { catalogHref, siteUrl, toolHref } from '../../tools/routes'
import { contactEmail } from '../../tools/site-identity'
import { french } from '../../tools/site-languages'

export const dynamic = 'force-dynamic'

function safeText(value: string) {
  return value.replace(/[\r\n]+/g, ' ')
    .replaceAll('\\', '\\\\').replaceAll('[', '\\[').replaceAll(']', '\\]')
    .replaceAll('(', '\\(').replaceAll(')', '\\)')
}

export async function GET() {
  const tools = await publishedTools(french)
  const lines = [
    '# GamerToolLab',
    '',
    'Outils gaming gratuits : générateurs, calculateurs et tests pour les joueurs.',
    '',
    `- [Catalogue](${new URL(catalogHref('fr'), siteUrl).href})`,
    `- [À propos](${new URL(informationHref('about', 'fr'), siteUrl).href})`,
    `- [Contact](${new URL(informationHref('contact', 'fr'), siteUrl).href})`,
    `- [Mentions légales](${new URL(informationHref('legal', 'fr'), siteUrl).href})`,
    `- E-mail : ${contactEmail}`,
    '',
    '## Outils publiés',
    '',
    ...tools.map((tool) => `- [${safeText(tool.title)}](${new URL(toolHref(tool, 'fr'), siteUrl).href}) — ${safeText(tool.description)}`),
    '',
  ]
  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8', 'Vary': 'Accept' },
  })
}
