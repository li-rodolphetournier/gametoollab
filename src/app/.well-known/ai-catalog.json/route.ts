import { siteUrl } from '../../../tools/routes'

export function GET() {
  return Response.json({
    specVersion: '1.0',
    entries: [{
      identifier: 'urn:air:gamertoollab.com:mcp:catalog',
      displayName: 'GamerToolLab : catalogue des outils gaming',
      type: 'application/mcp-server-card+json',
      url: new URL('/mcp/server-card', siteUrl).href,
      representativeQueries: [
        'Où trouver un créateur de tier list pour classer mes jeux préférés ?',
        'Quel outil permet de calculer le temps de téléchargement d’un jeu ?',
        'Je cherche un générateur de noms pour mon pseudo de joueur.',
        'Where can I find a free controller tester for gaming?',
      ],
    }],
  }, { headers: {
    'Content-Type': 'application/ai-catalog+json',
    'Access-Control-Allow-Origin': '*',
    'Cache-Control': 'public, max-age=3600',
  } })
}
