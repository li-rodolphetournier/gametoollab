export const seoPageDefaults = [
  {
    key: 'home', label: 'Accueil',
    fr: { heading: 'La boîte à outils des joueurs', seoTitle: 'Outils gaming gratuits', metaDescription: 'Générateurs, calculateurs et tests gratuits pour les joueurs : trouve un pseudo, classe tes jeux et prépare ta prochaine partie.', intro: '' },
    en: { heading: 'Tools for gamers', seoTitle: 'Free gaming tools', metaDescription: 'Free generators, calculators and tests for gamers: find a name, rank your games and plan your next session.', intro: '' },
  },
  {
    key: 'catalog', label: 'Catalogue',
    fr: { heading: 'Tous les outils gaming', seoTitle: 'Outils gaming gratuits : générateurs et calculateurs', metaDescription: 'Parcours les outils gratuits de GamerToolLab : générateurs de noms, outils de texte, calculateurs, tests de réflexes et de manettes.', intro: 'Choisis une catégorie ou ouvre directement un outil. Les générateurs, calculateurs et tests fonctionnent dans ton navigateur, sans créer de compte.' },
    en: { heading: 'All gaming tools', seoTitle: 'Free gaming tools and calculators', metaDescription: 'Browse free name generators, text tools, calculators, reaction tests and gamepad tools on GamerToolLab.', intro: 'Choose a category or open a tool directly. Generators, calculators and tests run in your browser without creating an account.' },
  },
  {
    key: 'generateurs', label: 'Générateurs',
    fr: { heading: 'Générateurs de pseudos et de noms gaming', seoTitle: 'Générateurs de pseudos, personnages et clans', metaDescription: 'Trouve un pseudo gaming, un nom de personnage ou de clan et une bio Discord avec nos générateurs gratuits.', intro: 'Crée une identité pour ton prochain jeu : commence par un pseudo, puis cherche un nom de personnage, un tag de clan ou une bio pour ton profil.' },
    en: { heading: 'Gaming name generators', seoTitle: 'Gaming name, character and clan generators', metaDescription: 'Find a gaming username, character name, clan tag or Discord bio with free generators.', intro: 'Build your gaming identity with a username, character name, clan tag or a short Discord bio.' },
  },
  {
    key: 'texte', label: 'Texte',
    fr: { heading: 'Outils de texte et générateurs de paragraphes', seoTitle: 'Anagrammes, majuscules et lorem ipsum', metaDescription: 'Convertis un texte en majuscules, trouve des anagrammes et crée du lorem ipsum ou du texte fantastique.', intro: 'Transforme ton texte pour un profil, une maquette ou un univers fictif. Chaque outil répond à un besoin précis, de la casse aux paragraphes.' },
    en: { heading: 'Text tools and paragraph generators', seoTitle: 'Anagrams, text case and lorem ipsum tools', metaDescription: 'Change text case, find anagrams and generate lorem ipsum or fantasy paragraphs.', intro: 'Prepare text for a profile, design mockup or fictional world with the right tool for each task.' },
  },
  {
    key: 'calculateurs', label: 'Calculateurs',
    fr: { heading: 'Calculateurs pour les jeux vidéo', seoTitle: 'Calculateurs gaming : téléchargement, stockage et coût', metaDescription: 'Estime le temps de téléchargement d’un jeu, l’espace disque nécessaire et son coût par heure de jeu.', intro: 'Entre tes propres chiffres pour prévoir une installation ou comparer le coût d’un jeu. Les résultats restent des estimations fondées sur tes paramètres.' },
    en: { heading: 'Video game calculators', seoTitle: 'Gaming download, storage and cost calculators', metaDescription: 'Estimate game download time, disk space and cost per hour of play.', intro: 'Enter your own figures to plan an install or compare game costs. Results are estimates based on your inputs.' },
  },
  {
    key: 'performance', label: 'Performance',
    fr: { heading: 'Tests de réflexes et de précision', seoTitle: 'Test de réflexes et sensibilité souris gaming', metaDescription: 'Mesure ton temps de réaction et convertis la sensibilité de ta souris entre DPI et jeux.', intro: 'Teste tes réflexes sur plusieurs essais ou ajuste tes réglages de souris pour garder des sensations cohérentes entre deux jeux.' },
    en: { heading: 'Reaction and precision tools', seoTitle: 'Reaction time test and mouse sensitivity converter', metaDescription: 'Measure reaction time and convert mouse sensitivity between DPI settings and games.', intro: 'Test your reactions across several trials or compare mouse settings between games.' },
  },
  {
    key: 'creation', label: 'Création',
    fr: { heading: 'Créer une tier list gaming', seoTitle: 'Créateur de tier list de jeux gratuit', metaDescription: 'Classe tes jeux, consoles ou personnages dans une tier list personnalisée et exporte-la en image PNG.', intro: 'Ajoute tes propres éléments, déplace-les entre les rangs et garde plusieurs classements pour les retrouver plus tard.' },
    en: { heading: 'Create a gaming tier list', seoTitle: 'Free game tier list maker', metaDescription: 'Rank games, consoles or characters in a custom tier list and export it as a PNG image.', intro: 'Add your own items, move them between ranks and keep multiple lists for later.' },
  },
  {
    key: 'peripheriques', label: 'Périphériques',
    fr: { heading: 'Tester une manette de jeu', seoTitle: 'Test manette et détection du stick drift', metaDescription: 'Vérifie les boutons, gâchettes et sticks de ta manette pour repérer un éventuel stick drift.', intro: 'Branche ta manette et contrôle ses entrées dans le navigateur. Compare la position des sticks au repos et en mouvement.' },
    en: { heading: 'Test a game controller', seoTitle: 'Gamepad tester and stick drift check', metaDescription: 'Check gamepad buttons, triggers and sticks to spot possible stick drift.', intro: 'Connect your controller and check its inputs in your browser, including stick positions at rest and in motion.' },
  },
  {
    key: 'decouverte', label: 'Découverte',
    fr: { heading: 'Choisir son prochain jeu', seoTitle: 'Quel jeu faire ensuite ? Sélecteur aléatoire', metaDescription: 'Ajoute tes jeux en attente et laisse un sélecteur aléatoire choisir ton prochain jeu.', intro: 'Quand ton backlog devient trop long, rassemble les jeux qui te tentent et laisse le hasard décider de ta prochaine partie.' },
    en: { heading: 'Pick your next game', seoTitle: 'What game should I play next? Random picker', metaDescription: 'Add games from your backlog and let a random picker choose what to play next.', intro: 'When your backlog gets too long, list the games you want to try and let chance choose your next session.' },
  },
] as const

export type SeoPageKey = (typeof seoPageDefaults)[number]['key']
