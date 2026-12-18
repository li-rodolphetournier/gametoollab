export const guideCollectionPath = '/guides'

type FactTable = {
  caption: string
  headers: [string, string]
  rows: [string, string][]
}

type Guide = {
  slug: string
  toolSlug: string
  title: string
  description: string
  answer: string
  action: string
  sections: { title: string; paragraphs: string[]; table?: FactTable; steps?: string[] }[]
  sources: { label: string; href: string }[]
  checkedAt: string
}

export const practicalGuides = [
  {
    slug: 'combien-jeux-ssd-1-to',
    toolSlug: 'calculateur-stockage-jeux',
    title: 'Combien de jeux peut-on installer sur un SSD de 1 To ?',
    description: 'Estime le nombre de jeux qui tiennent sur un SSD de 1 To en partant de l’espace libre réel, avec quatre exemples et une réserve pour les mises à jour.',
    answer: 'Avec 800 Go réellement libres et 100 Go gardés en réserve, tu peux installer environ 14 jeux de 50 Go ou 7 jeux de 100 Go. Ce sont des exemples : le chiffre qui compte est l’espace libre sur ton disque, pas le « 1 To » écrit sur la boîte.',
    action: 'Calculer combien de jeux tiennent sur mon disque',
    checkedAt: '2026-12-17',
    sections: [
      {
        title: '1 To annoncé : quel espace peux-tu vraiment utiliser ?',
        paragraphs: [
          'Un téraoctet correspond à 1 000 Go décimaux, soit environ 931 Gio en unités binaires, avant les partitions, le système et les fichiers. Le changement d’unité ne fait pas disparaître de stockage. Certains écrans affichent les valeurs binaires avec une étiquette « Go ».',
          'Pour éviter de mélanger Go et Gio, relève l’espace libre et la taille installée des jeux au même endroit, ou vérifie que les unités sont cohérentes. Sur Steam, regarde l’onglet Stockage pour les jeux déjà installés.',
        ],
      },
      {
        title: 'Quatre exemples avec 700 Go disponibles pour les jeux',
        paragraphs: ['On part ici de 800 Go libres et on met volontairement 100 Go de côté. Cette réserve est une hypothèse, pas un minimum obligatoire.'],
        table: {
          caption: 'Nombre maximal de jeux de même taille dans cet exemple',
          headers: ['Taille installée par jeu', 'Nombre de jeux'],
          rows: [['20 Go', '35'], ['50 Go', '14'], ['100 Go', '7'], ['150 Go', '4 (il reste 100 Go en plus de la réserve)']],
        },
      },
      {
        title: 'Calcule ta bibliothèque, pas une moyenne',
        paragraphs: ['Trois jeux de 120 Go, quatre de 60 Go et cinq de 20 Go occupent 700 Go au total. Douze jeux tiennent donc dans notre exemple, sans empiéter sur la réserve. Un gros correctif peut demander de l’espace temporaire quand le client réécrit des fichiers du jeu.'],
        steps: ['Relève l’espace libre sur le volume où tu installes tes jeux.', 'Choisis la réserve que tu veux conserver.', 'Additionne les tailles installées, pas les tailles des téléchargements.'],
      },
    ],
    sources: [
      { label: 'NIST : préfixes des unités binaires', href: 'https://pml.nist.gov/cuu/Units/binary.html' },
      { label: 'Seagate : comprendre la capacité affichée', href: 'https://www.seagate.com/ca/fr/support/kb/lacie/why-does-my-hard-drive-report-less-capacity-than-indicated-on-the-drives-label-172191en/' },
      { label: 'Valve : fonctionnement des mises à jour SteamPipe', href: 'https://partner.steamgames.com/doc/sdk/uploading?l=french' },
    ],
  },
  {
    slug: 'detecter-stick-drift-manette',
    toolSlug: 'test-manette',
    title: 'Comment savoir si ta manette a du stick drift ?',
    description: 'Repère un joystick qui dérive au repos, distingue un réglage de zone morte d’un défaut récurrent et sache quand contacter le fabricant.',
    answer: 'Si le point du joystick reste décalé dans le testeur alors que tu ne touches pas au stick, relâche-le plusieurs fois et refais le test. Un décalage qui revient, surtout dans plusieurs jeux ou avec une autre connexion, est un indice de stick drift. Ce n’est pas à lui seul un diagnostic matériel.',
    action: 'Ouvrir le testeur de manette',
    checkedAt: '2026-12-17',
    sections: [
      {
        title: 'Vérifie d’abord ce que fait le stick au repos',
        paragraphs: ['Le testeur affiche les axes signalés par le navigateur. Un écart léger et isolé ne suffit pas : cherche une déviation persistante et reproductible, pas un pourcentage universel.'],
        steps: ['Connecte ta manette et appuie sur un bouton pour que le navigateur la détecte.', 'Pose-la sans toucher les sticks et observe la position des deux points.', 'Déplace le stick dans plusieurs directions. Relâche-le sans l’accompagner et répète plusieurs fois.', 'Si possible, refais le test en USB, si ta manette le permet, et dans un autre jeu avec les réglages par défaut.'],
        table: {
          caption: 'Trois observations à distinguer',
          headers: ['Ce que tu vois', 'Ce que ça indique'],
          rows: [['Écart répété au repos', 'Indice à confirmer sur une autre connexion ou dans un autre jeu.'], ['Mouvement visible seulement dans un jeu', 'Vérifie son profil de commandes et sa zone morte.'], ['La manette n’apparaît pas', 'Vérifie la connexion et la prise en charge par le navigateur.']],
        },
      },
      {
        title: 'La zone morte peut masquer le problème',
        paragraphs: [
          'Une zone morte plus grande ignore une partie des petites déviations autour du centre. Si le déplacement disparaît après ce réglage, cela ne prouve pas que le joystick est réparé.',
          'Si le décalage persiste, suis l’assistance du fabricant : mise à jour ou réinitialisation quand elle est recommandée, calibration sur les modèles compatibles, puis prise en charge si nécessaire. Sur Xbox, l’outil officiel de recalibrage ne corrige pas forcément l’usure physique.',
        ],
      },
    ],
    sources: [
      { label: 'PlayStation : résolution des problèmes DualSense', href: 'https://www.playstation.com/fr-fr/support/hardware/troubleshoot-dualsense/' },
      { label: 'Nintendo : réactivité et dérive du stick Joy-Con', href: 'https://www.nintendo.com/fr-fr/Assistance/Nintendo-Switch/Les-sticks-des-manettes-Joy-Con-ne-repondent-pas-correctement-ou-ne-fonctionnent-pas-bug-de-reactivite-du-stick-ou-drift--1908347.html' },
      { label: 'Xbox : outil de recalibrage et limites', href: 'https://news.xbox.com/fr-fr/2024/11/14/la-mise-a-jour-systeme-xbox-de-novembre-est-en-cours-de-deploiement-avec-des-nouveautes-pour-les-consoles-accessoires-pc-gaming-et-le-cloud-gaming/' },
    ],
  },
  {
    slug: 'temps-telecharger-jeu-100-go',
    toolSlug: 'calculateur-temps-telechargement',
    title: 'Combien de temps pour télécharger un jeu de 100 Go ?',
    description: 'Estime le temps pour télécharger 100 Go selon ton débit, convertis Mo/s en Mbit/s et distingue téléchargement, décompression et installation.',
    answer: 'Un téléchargement de 100 Go prend théoriquement 2 h 13 min 20 s à 100 Mbit/s, 26 min 40 s à 500 Mbit/s ou 13 min 20 s à 1 Gbit/s. Ces durées supposent un débit constant et n’incluent pas le temps supplémentaire d’installation.',
    action: 'Calculer le temps avec mon débit réel',
    checkedAt: '2026-12-17',
    sections: [
      {
        title: 'Temps de téléchargement par débit',
        paragraphs: ['On utilise ici les unités décimales : 100 Go = 100 000 Mo, soit 800 000 mégabits. Divise 800 000 par le débit soutenu en Mbit/s pour obtenir la durée en secondes.'],
        table: {
          caption: 'Durées théoriques pour transférer 100 Go, hors installation',
          headers: ['Débit réellement tenu', 'Durée du téléchargement'],
          rows: [['50 Mbit/s', '4 h 26 min 40 s'], ['100 Mbit/s', '2 h 13 min 20 s'], ['300 Mbit/s', 'Environ 44 min 27 s'], ['500 Mbit/s', '26 min 40 s'], ['1 000 Mbit/s', '13 min 20 s']],
        },
      },
      {
        title: 'Prends le débit de Steam, pas celui de l’abonnement',
        paragraphs: ['Si Steam affiche 30 Mo/s de manière stable, cela équivaut à 240 Mbit/s. À cette vitesse, 100 Go prennent environ 55 min 33 s. Ne confonds pas le « b » des bits avec le « o » des octets. Vérifie aussi que tu utilises la taille à télécharger et non la taille occupée après installation.'],
      },
      {
        title: 'Pourquoi le jeu peut ne pas être prêt à l’heure estimée',
        paragraphs: ['Le débit peut varier avec le Wi-Fi et le serveur. Steam peut aussi ralentir les transferts pendant que le processeur décompresse les données ou que le disque les écrit. Si le débit réseau baisse mais que le disque travaille, cela ne veut pas forcément dire que ta fibre est en panne.'],
        steps: ['Observe le débit réseau dans la file de téléchargement pendant quelques minutes.', 'Renseigne une valeur représentative, pas le pic le plus haut.', 'Compare la progression réseau et l’activité disque avant de diagnostiquer un ralentissement.'],
      },
    ],
    sources: [
      { label: 'Steam : bits, octets et débit de téléchargement', href: 'https://help.steampowered.com/fr/faqs/view/5AC5-8056-E88F-F3FF' },
      { label: 'Steam : ralentissements liés au processeur et au disque', href: 'https://help.steampowered.com/en/faqs/view/3548-a9f4-02a3-940f' },
    ],
  },
  {
    slug: 'comment-departager-jeux-tier-list',
    toolSlug: 'createur-tier-list',
    title: 'Comment départager deux jeux dans une Tier List ?',
    description: 'Une méthode simple pour comparer deux jeux à égalité et construire une Tier List cohérente, sans confondre préférences personnelles et qualité technique.',
    answer: 'Choisis tes critères avant de classer les jeux, note chacun de 0 à 5 et compare les scores pondérés. Si les scores restent proches, garde les deux jeux dans le même tier ou départage-les selon ton critère prioritaire.',
    action: 'Créer ma Tier List de jeux',
    checkedAt: '2026-12-18',
    sections: [
      {
        title: 'Définis ce que ton classement mesure',
        paragraphs: ['Une Tier List personnelle ne répond pas à la même question qu’un classement technique. Précise si tu compares le plaisir de jeu, la qualité de réalisation ou la valeur de rejouabilité. Compare des jeux selon des critères identiques et indique les versions testées.'],
        steps: ['Choisis trois ou quatre critères adaptés aux jeux.', 'Fixe les poids avant de noter.', 'Attribue une note de 0 à 5 à chaque critère.'],
      },
      {
        title: 'Exemple de comparaison pondérée',
        paragraphs: ['Dans cet exemple fictif, le gameplay compte pour 40 %, la rejouabilité pour 30 %, la technique pour 20 % et la présentation pour 10 %. Multiplie chaque note par son poids, puis additionne les résultats.'],
        table: {
          caption: 'Exemple de notes sur 5 pour deux jeux fictifs',
          headers: ['Critère et poids', 'Jeu A / Jeu B'],
          rows: [['Gameplay (40 %)', '5 / 4'], ['Rejouabilité (30 %)', '3 / 5'], ['Technique (20 %)', '4 / 4'], ['Présentation (10 %)', '4 / 4'], ['Score pondéré', '4,1 / 4,3']],
        },
      },
      {
        title: 'Que faire si les deux jeux restent proches ?',
        paragraphs: ['Un écart de 0,2 point ne prouve pas qu’un jeu est objectivement meilleur. Si le gameplay est ta priorité, tu peux préférer le jeu A malgré le score global du jeu B. Tu peux aussi garder les deux dans le même tier et expliquer ton choix.'],
      },
      {
        title: 'Construis ton classement',
        paragraphs: ['Utilise le créateur de Tier List pour organiser les jeux par niveau, puis relis ton classement en vérifiant que tu appliques les mêmes critères à chaque jeu.'],
        steps: ['Ajoute les jeux à comparer.', 'Place les jeux dans les niveaux S à D selon tes critères.', 'Vérifie les égalités avant de partager ton classement.'],
      },
    ],
    sources: [],
  },
] satisfies Guide[]

export const guideHref = (slug: string) => `${guideCollectionPath}/${slug}`
export const findGuide = (slug: string) => practicalGuides.find((guide) => guide.slug === slug)
export const guideForTool = (toolSlug: string) => practicalGuides.find((guide) => guide.toolSlug === toolSlug)
export const frenchToolHref = (slug: string) => `/outils/${slug}`
