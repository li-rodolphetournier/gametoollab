function words(prefixes: string, suffixes: string) {
  return {
    prefixes: prefixes.split(' '),
    suffixes: suffixes.split(suffixes.includes('|') ? '|' : ' '),
  }
}

export const nameStyles = {
  username: {
    'Fantasy': words(
      'Astra Lune Sylve Rune Ombre Éther Draco Brume Ambre Silex Nacre Aube Sève Cendre Givre Lichen',
      'Lame Forge Griffe Garde Flamme Cendre Éclat Songe Fable Ronce Écaille Roc Iris Foudre Veille Reflet Voile Rune Cime Braise Nuit Cristal Mousse Plume',
    ),
    'Arcade': words(
      'Pixel Turbo Combo Retro Neon Bit Glitch Boost Joystick Circuit Sprite Bonus Chroma Pogo Laser Loop',
      'Dash Rush Spark Wave Loop Jump Shift Bonus Bounce Quest Flip Drift Flash Remix Beam Burst Fuse Jolt Spin Stage Zap Pulse Replay Beat',
    ),
    'Compétitif': words(
      'Clutch Viper Rift Zero Ace Nova Ghost Storm Nitro Frost Echo Void Orbit Steel Vector Blitz',
      'Strike Scope Pulse Fang Vex Core Shot Prime Focus Break Aim Apex Blade Flare Streak Match Talon Flux Edge Wing Surge Chase Bolt Peak',
    ),
    'Cyberpunk': words(
      'Chrome Cipher Synth Proxy Hacker Matrix Nano Circuit Neon Glitch Byte Codec Cyber Spectral Null Vector',
      'Link Port Trace Wire Shell Chip Stack Drift Code Proxy Cache Loop Volt Flux Dash Spike Shift Relay Phase Node Gate Frame Core Bit',
    ),
    'Humour': words(
      'Patate Chaussette Cornichon Kiwi Biscotte Brocoli Tartine Pigeon Grumeau Croquette Tofu Moufle Cactus Gaufre Nouille Popcorn',
      'Furtif Farceur Boudeur Turbo Pressé Distrait Zen Glouton Royal Perdu Grognon Masqué Suprême Fêlé Enragé Stratège Volant Mystère Rigolo Sauvage Piquant Tordu Lunaire Croustillant',
    ),
    'Sombre': words(
      'Spectre Minuit Corbeau Cendre Abîme Suie Obsidienne Faille Spectral Noir Brume Cobalt Ombre Revenant Grésil Crépuscule',
      'Crypte Givre Exil Osselet Griffe Râle Nuit Voile Forge Cendre Silence Braise Morsure Linceul Masque Épine Vestige Pénombre Sang Faille Cauchemar Serment Mirage Brouillard',
    ),
    'Mythologie': words(
      'Hydra Orion Atlas Artémis Loki Freyja Anubis Bastet Iris Séléné Héphaïstos Héra Amon Janus Gaïa Nyx',
      'Oracle Temple Égide Couronne Forge Flèche Étoile Flambeau Foudre Olympe Comète Éclipse Serment Aile Perle Griffe Sceau Garde Veille Lame Voile Crête Abîme Azur',
    ),
    'Cozy et nature': words(
      'Mochi Thé Cocon Mousse Pollen Sauge Pralin Glace Renard Nuage Tilleul Loutre Verveine Rosée Flocon Matcha',
      'Douceur Rosée Fable Plume Pétale Vallon Forêt Lueur Tasse Jardin Sieste Colline Miel Lin Cocon Bois Souffle Perle Feuille Nid Azur Dune Brise Aube',
    ),
  },
  character: {
    'Fantasy': words(
      'Aélis Kaelor Nym Rhovan Elara Theryn Maëlys Vorik Erynn Sael Tarian Liora Oryn Riven Althéa Varek',
      'des Brumes|de Hautecombe|aux Mille Runes|du Val-Cendré|la Lame d’Argent|des Hautes Marches|du Bois Noir|des Étoiles|de la Tour d’Ambre|du Pacte de Jade|des Mille Sources|du Pic de Verre|des Ailes Rouges|du Bosquet Perdu|à la Cape d’Azur|des Deux Rivières|de la Forge des Vents|du Gué Lunaire|des Sables de Givre|de l’Île des Veilleurs|du Portail Voilé|de la Pierre Vive|du Val des Lucioles|de la Flamme Bleue',
    ),
    'Science-fiction': words(
      'Nova Iona Kaï Soren Lyra Vega Rin Dax Eiko Sol Juno Indy Ilyan Tal Nia Zev',
      'Voss Méridian Kestrel Janus Orion Helix Nadir Sagan Turing Kepler Calypso Harlow Tethys Vega Rook Argos Reyes Okoye Novak Quinn Naris Akari Chen Vance',
    ),
    'Médiéval': words(
      'Gautier Isabeau Milon Aliénor Renaud Ysabelet Perrin Aubeline Alix Guillemette Hugues Agnès Jehan Mathilde Amaury Bertille',
      'de Montfaucon|de Valmont|le Veilleur|de Rochebrune|des Landes|de Clairval|de l’Orme|du Gué|du Pont-Vieux|de la Haute-Lande|de Castelbrume|de Bellecombe|du Bois-Franc|de Griseval|de Villeforge|des Trois Tours|du Pré-d’Argile|de Pierrefroide|du Val-des-Saules|de Rochegrise|de Montargent|de la Cour des Lys|du Vieil Étang|des Frênes',
    ),
    'Elfe': words(
      'Aelwyn Ilvara Naëlor Thaliel Elowen Aryndel Lethar Selyra Orinel Fëalys Elyanor Lirwen Nuala Tyriel Vaël Yllara',
      'Brisefeuille|Claireronce|Sylvelune|Plume-de-Saule|Arc-de-Lierre|Garde-Sève|Lieur-de-Racines|Chant-de-Pluie|Tissebrume|Roselueur|Clairenuit|Fil-de-Rosée|Pas-d’Écorce|Veillefeuille|Songebuis|Mousseombre|Lame-de-Hêtre|Herborêve|Merlefleur|Feuille-d’Aube|Branche-d’Ambre|Sureau-d’Argent|Cime-de-Verre|Vautour-de-Lune',
    ),
    'Nain': words(
      'Bram Durna Thora Odrik Magra Bordin Dagna Bruni Hilda Skarn Dvalin Ygda Torva Grimna Ordek Fenrik',
      'Brisepierre|Poing-de-Cuivre|Forgefer|Barbe-de-Suif|Heurtefer|Maillegivre|Rocbrun|Enclume-Rouge|Porte-Fer|Briselave|Main-de-Basalte|Gravemarteau|Barbe-d’Or|Casse-Mine|Frappe-Rune|Pierre-Rousse|Forgecendre|Œil-de-Quartz|Soufflet-Noir|Garde-Mine|Torsenclume|Courte-Mèche|Tranche-Schiste|Ciselor',
    ),
    'Pirate': words(
      'Anne Marin Bart Iska Owen Selma Jack Salomé Morgan Zola Inigo Héloïse Diego Imane Jules Silas',
      'des Écueils|Sans-Boussole|de la Baie Noire|Crochet-d’Ivoire|Passe-Lame|du Cap des Brumes|Brise-Mât|de la Conque Rouge|des Trois Récifs|du Flot-Pâle|Tranchecorde|du Large|Pied-de-Cuivre|des Îles Salées|du Vent d’Est|de la Marée Haute|de Port-Lune|de la Crique Muette|du Filin Rouge|de l’Ancre Fendue|du Neuvième Cap|de Lamevague|des Sables Noirs|de la Voile Pourpre',
    ),
    'Cyberpunk': words(
      'Akio Cora Nox Neva Jin Mira Pax Lux Rio Cass Mika Tao Nyra Dex Skye Ilex',
      'Circuit Zero Crash Nyx Protocol Flux Byte Optic Signal Wire Node Synth Fuse Relay Switch Kernel Trace Dice Ghost Cross Relayne Glint Static Chrome',
    ),
    'Contemporain': words(
      'Camille Robin Charlie Alix Sasha Lou Eden Noah Lina Léon Nour June Alex Jade Mehdi Nina',
      'Moreau Rivière Laurent Aubry Mendes Lane Soler Cohen Roy Mercer Verne Dubois Diallo Marchand Simon Renard Bauer Fontaine Haddad Caron Klein Vidal Rossi Park',
    ),
  },
  clan: {
    'Compétitif': words(
      'Apex Rival Nova Vortex Iron Pixel Obsidian Arc Vertigo Razor Focus Bolt Ember Alpha Vector Rift',
      'Squad Command Crew Strike Vanguard Collective Unit Tactics Division League Alliance Elite Core Legion Brigade Syndicate Force Prime Regiment Coalition Front Battalion Company Team',
    ),
    'Guilde fantasy': words(
      'Lune Éclipse Givre Cendre Émeraude Griffe Orage Runes Ambre Braises Foudre Aurore Brume Ronce Chêne Obsidienne',
      'Sentinelles Confrérie Veilleurs Garde Pacte Légion Ordre Serment Cercle Cohorte Alliance Vigiles Lames Compagnie Égide Forteresse Vigilance Rempart Forge Bannière Chevalerie Conseil Grimoire Union',
    ),
    'Arcade et détente': words(
      'Turbo Panda Pixel Potion Combo Biscuit Loot Mochi Dragon Gaufre Bubble Tofu Ramen Cactus Disco Waffle',
      'Club Crew Party Riders Brigade Collectif Gang Squad Team Guild Arcade Friends Bunch Lounge Corner Rollers Jumpers Racers Circuit Palace Boost Parade Mash Remix',
    ),
    'Tactique': words(
      'Bravo Delta Sierra Echo Viper Shadow Falcon Granite Cipher Cobalt Nomad Phantom Ridge Raven Orion Havoc',
      'Ops Company Recon Base Command Fleet Guard Patrol Sector Cell Corps Frontier Team Watch Signal Section Station Force Outpost Unit Squad Coalition Network Division',
    ),
    'Équipage pirate': words(
      'Écume Kraken Récif Marée Corsaire Vent Triton Écueil Manche Tempête Vague Ancre Corail Chimère Albatros Sel',
      'Équipage Frégate Chaloupe Corsaires Mutins Escadre Flottille Vigie Amiral Gouvernail Armada Capitaines Aventuriers Gardiens Confrérie Serment Coalition Requins Pavillon Vigiles Brigade Rameurs Compagnie Galion',
    ),
    'Humour': words(
      'Chaussette Patate Gratin Baguette Courgette Popcorn Croquette Compote Pigeon Tartine Nouille Chouquette Poulet Boulette Radis Ravioli',
      'Panique Crew Club Enragé Masqué Alerte Tactique Turbo Brigade Collectif Mob Parade Intergalactique Express Squad Pirate Suprême Infiltré Complot Volant Gourmand Mystère Royal Élite',
    ),
    'Sombre': words(
      'Minuit Obsidienne Crypte Nécropole Corbeau Abîme Cendre Néant Spectre Sépia Ombre Soufre Grésil Silence Gouffre Éclipse',
      'Veilleurs Ordre Serment Garde Déchus Vigilance Escadre Légion Meute Sentinelles Pacte Errants Revenants Exil Cercle Brigade Lames Alliance Conseil Cohorte Grimoire Rôdeurs Bastion Gardiens',
    ),
    'Exploration spatiale': words(
      'Quasar Pulsar Comète Zénith Nébuleuse Orbite Galaxie Solaris Saturne Vega Cosmos Titan Andromède Eclipse Photon Plasma',
      'Flotte Explorateurs Navigants Escadre Équipage Mission Cadets Pilotes Station Avant-poste Pionniers Relais Observatoire Astroguides Cercle Alliance Commandement Brigade Expédition Atlas Fédération Colonie Cartographes Académie',
    ),
  },
}
