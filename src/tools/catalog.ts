export const toolCatalog = [
  {
    slug: 'generateur-pseudo-gaming',
    category: 'Générateurs',
    title: 'Générateur de pseudos gaming',
    description: 'Trouve des idées de pseudos et copie ton favori en un clic.',
    englishTitle: 'Gaming name generator',
    englishDescription: 'Discover gaming names and copy your favourite in one click.',
  },
  {
    slug: 'calculateur-temps-telechargement',
    category: 'Calculateurs',
    title: 'Calculateur de temps de téléchargement',
    description: 'Estime le temps nécessaire pour télécharger un jeu avec ta connexion.',
    englishTitle: 'Download time calculator',
    englishDescription: 'Estimate how long a game will take to download on your connection.',
  },
  {
    slug: 'createur-tier-list',
    category: 'Création',
    title: 'Créateur de tier lists',
    description: 'Classe tes jeux, personnages ou consoles et exporte ton classement en PNG.',
    englishTitle: 'Tier list maker',
    englishDescription: 'Rank your games, characters or consoles and export your list as a PNG.',
  },
  {
    slug: 'generateur-nom-personnage',
    category: 'Générateurs',
    title: 'Générateur de noms de personnages',
    description: 'Trouve un nom et un titre pour ton prochain personnage de jeu de rôle.',
    englishTitle: 'Character name generator',
    englishDescription: 'Find a name and a title for your next role-playing character.',
  },
  {
    slug: 'test-manette',
    category: 'Périphériques',
    title: 'Testeur de manettes et de stick drift',
    description: 'Vérifie les boutons, les gâchettes et la position des sticks de ta manette.',
    englishTitle: 'Gamepad and stick drift tester',
    englishDescription: 'Check the buttons, triggers and stick position on your gamepad.',
  },
  {
    slug: 'generateur-nom-clan',
    category: 'Générateurs',
    title: 'Générateur de noms de clans',
    description: 'Trouve un nom de clan et un tag court pour ton équipe ou ta guilde.',
    englishTitle: 'Clan name generator',
    englishDescription: 'Find a clan name and a short tag for your team or guild.',
  },
] as const

export type ToolSlug = (typeof toolCatalog)[number]['slug']

export function findTool(slug: string) {
  return toolCatalog.find((tool) => tool.slug === slug)
}
