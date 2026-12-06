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
  {
    slug: 'cout-par-heure-de-jeu',
    category: 'Calculateurs',
    title: 'Calculateur de coût par heure de jeu',
    description: 'Estime ce que te coûte chaque heure de jeu en tenant compte des DLC et de la revente.',
    englishTitle: 'Gaming cost per hour calculator',
    englishDescription: 'Work out what each hour of gaming costs, including DLC and resale.',
  },
  {
    slug: 'test-de-reflexes',
    category: 'Performance',
    title: 'Test de réflexes',
    description: 'Réagis au signal vert sur cinq essais et compare ton meilleur temps à ta médiane.',
    englishTitle: 'Reaction time test',
    englishDescription: 'React to the green signal over five trials and compare your best time with your median.',
  },
  {
    slug: 'choisir-son-prochain-jeu',
    category: 'Découverte',
    title: 'Sélecteur du prochain jeu',
    description: 'Ajoute les jeux de ta liste et laisse le hasard décider lequel lancer.',
    englishTitle: 'Next game picker',
    englishDescription: 'Add games from your backlog and let chance decide what to play next.',
  },
  {
    slug: 'convertisseur-sensibilite-souris',
    category: 'Performance',
    title: 'Convertisseur de sensibilité souris',
    description: 'Convertis un réglage entre jeux ou entre deux DPI en conservant la même distance pour un tour complet.',
    englishTitle: 'Mouse sensitivity converter',
    englishDescription: 'Convert settings between games or DPI profiles while keeping the same distance per turn.',
  },
  {
    slug: 'calculateur-stockage-jeux',
    category: 'Calculateurs',
    title: 'Calculateur de stockage pour jeux',
    description: 'Vérifie si tes prochains jeux rentrent sur ton disque en gardant de la place pour les mises à jour.',
    englishTitle: 'Game storage calculator',
    englishDescription: 'Check whether your games fit on your drive while keeping room for updates.',
  },
  {
    slug: 'generateur-bio-discord',
    category: 'Générateurs',
    title: 'Générateur de bio Discord',
    description: 'Crée une bio gaming courte à personnaliser et à copier dans ton profil Discord.',
    englishTitle: 'Discord bio generator',
    englishDescription: 'Create a short gaming bio to personalize and copy into your Discord profile.',
  },
] as const

export type ToolSlug = (typeof toolCatalog)[number]['slug']

export function findTool(slug: string) {
  return toolCatalog.find((tool) => tool.slug === slug)
}
