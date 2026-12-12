import { informationHref } from '../../tools/information'
import { catalogHref, siteUrl } from '../../tools/routes'
import { contactEmail } from '../../tools/site-identity'

export function GET() {
  const page = (path: string) => new URL(path, siteUrl).href
  return new Response([
    '# GamerToolLab',
    '',
    '> Free gaming tools for players: generators, calculators and browser-based tests.',
    '',
    'GamerToolLab provides free gaming utilities. Tool results depend on user input and browser or device capabilities.',
    '',
    '## Key pages',
    '',
    `- [Home](${page('/')})`,
    `- [Tool catalog](${page(catalogHref('fr'))})`,
    `- [About](${page(informationHref('about', 'fr'))})`,
    `- [Contact](${page(informationHref('contact', 'fr'))})`,
    `- [Legal notice](${page(informationHref('legal', 'fr'))})`,
    `- [Privacy policy](${page(informationHref('privacy', 'fr'))})`,
    `- [Sitemap](${page('/sitemap.xml')})`,
    '',
    '## Machine-readable access',
    '',
    `- [Markdown homepage](${page('/home.md')})`,
    `- [MCP catalog](${page('/.well-known/ai-catalog.json')})`,
    `- Contact: mailto:${contactEmail}`,
    '',
  ].join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
