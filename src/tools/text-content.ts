import filmsIpsum from './ipsum-films-80s.json' with { type: 'json' }
import animeIpsum from './ipsum-anime-manga.json' with { type: 'json' }
import seriesIpsum from './ipsum-series.json' with { type: 'json' }

export const caseModes = ['MAJUSCULES', 'minuscules', 'Mots avec majuscule', 'Casse de phrase'] as const
export type CaseMode = (typeof caseModes)[number]

export function convertCase(text: string, mode: CaseMode, locale: string) {
  if (mode === 'MAJUSCULES') return text.toLocaleUpperCase(locale)
  const lower = text.toLocaleLowerCase(locale)
  if (mode === 'minuscules') return lower
  const uppercase = (_match: string, boundary: string, first: string) => boundary + first.toLocaleUpperCase(locale)
  if (mode === 'Mots avec majuscule') {
    return lower.replace(/(^|[^\p{L}\p{M}\p{N}’'])(\p{L})/gu, uppercase)
  }
  return lower.replace(/(^|[.!?…][\s"«»“”]*|\n[\s"«“]*)(\p{L})/gu, uppercase)
}

const loremOpening = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.'
const loremSentences = [
  'Vestibulum ante ipsum primis in faucibus orci luctus et ultrices posuere cubilia curae.',
  'Integer feugiat, mi sit amet facilisis interdum, tellus neque placerat elit, vel cursus nisl tortor at massa.',
  'Curabitur pretium justo non lectus porta, ut gravida metus rhoncus.',
  'Etiam pulvinar ligula sed tellus tristique, id gravida arcu condimentum.',
  'Nullam volutpat sem id sapien sodales, eget semper risus vehicula.',
  'Donec posuere ante in enim feugiat, vitae tincidunt mauris varius.',
  'Sed semper libero a nulla dapibus, sed lacinia risus laoreet.',
  'Phasellus sollicitudin nulla id scelerisque sodales, in condimentum libero blandit.',
  'Nunc rhoncus justo nec augue iaculis, a sagittis nunc pellentesque.',
  'Aenean faucibus erat non magna pharetra, ut congue diam dapibus.',
  'Morbi tempor risus sed neque egestas, sit amet fringilla leo scelerisque.',
  'Praesent scelerisque enim sit amet ligula pretium, ac varius quam luctus.',
]

export const fantasyLanguages = {
  'Elfique imaginaire': [
    'ae eil ia lau li na ne ola sae syl thé va',
    'la lae lian len lia mar mir na ria sa va vë',
    'el en eth ia in lir lin neth ra riel thil wen',
  ],
  'Nain imaginaire': [
    'bar bol din dor dur gar grim khar kor mor tar thur',
    'ag ard bal drim dur grum khaz mak nar or ru um',
    'ak an ar dul gar grim in ok orn um ur zor',
  ],
  'Draconique imaginaire': [
    'dra ghr kha kri osh rha sha ska thra vha zha zor',
    'az dra ek ghor ik khar laq mir raakh reth sra zug',
    'aak ak as ath eth ilm ish oth rix uk ur yx',
  ],
  'Astral imaginaire': [
    'ao aly aster ca elo io ly nao ori sai tia zé',
    'al ora ena ra mio siri eli sol nia vora sino vel',
    'ao aël ei ia iel io on ora os ou ri um',
  ],
} as const

export type FantasyLanguage = keyof typeof fantasyLanguages
export const paragraphCounts = [1, 2, 3, 5, 8, 10] as const

function paragraphs(count: number, generate: (index: number) => string) {
  return Array.from({ length: count }, (_, index) => generate(index)).join('\n\n')
}

function pick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)]
}

function shuffle<T>(items: readonly T[]) {
  const shuffled = [...items]
  for (let index = shuffled.length - 1; index > 0; index--) {
    const next = Math.floor(Math.random() * (index + 1))
    const current = shuffled[index]
    shuffled[index] = shuffled[next]
    shuffled[next] = current
  }
  return shuffled
}

function sentenceDeck({ sentences, settings, observations }: SentencePool) {
  const places = shuffle(settings)
  const details = shuffle(observations)
  const offsets = shuffle(details.map((_, index) => index))
  const variations = offsets.flatMap((offset) => places.map((place, index) =>
    `${place}, ${details[(index + offset) % details.length]}.`
  ))
  const originals = shuffle(sentences)
  const deck: string[] = []
  let variation = 0

  for (const original of originals) {
    deck.push(original, ...variations.slice(variation, variation + 3))
    variation += 3
  }
  return [...deck, ...variations.slice(variation)]
}

export function loremIpsum(count: number, style: IpsumStyle = 'classic', locale = 'fr', previous = '') {
  const language = locale.toLowerCase().split('-')[0] === 'fr' ? 0 : 1
  const theme = (ipsumThemes[style] ?? popCulturePools.get(style))?.[language] ?? classicIpsum
  const deck = sentenceDeck(theme)
  const fresh = deck.filter((sentence) => !previous.includes(sentence))
  // Larger requests can use the whole deck after the fresh sentences are exhausted.
  const available = fresh.length === deck.length
    ? deck
    : [...fresh, ...deck.filter((sentence) => previous.includes(sentence))]
  let cursor = 0

  return paragraphs(count, (index) => {
    const sentences = index === 0 && theme === classicIpsum ? [loremOpening] : []
    while (sentences.length < 4) {
      sentences.push(available[cursor % available.length])
      cursor += 1
    }
    return sentences.join(' ')
  })
}

export function fantasyText(count: number, language: FantasyLanguage) {
  const [starts, middles, ends] = fantasyLanguages[language].map((sounds) => sounds.split(' '))
  function word() {
    return pick(starts) + (Math.random() < 0.6 ? pick(middles) : '') + pick(ends)
  }

  return paragraphs(count, () => Array.from({ length: 3 + Math.floor(Math.random() * 2) }, () => {
    const words = Array.from({ length: 6 + Math.floor(Math.random() * 6) }, word)
    const line = words.map((value, index) => index === 4 && words.length >= 9 ? value + ',' : value).join(' ')
    return line[0].toUpperCase() + line.slice(1) + '.'
  }).join(' '))
}

const originalIpsumStyles = {
  "classic": "Lorem ipsum classique",
  "batman": "Batman ipsum",
  "rpg": "RPG fantasy ipsum",
  "fps": "FPS tactique ipsum",
  "arcade": "Arcade rétro ipsum",
  "cyberpunk": "Cyberpunk ipsum",
  "horror": "Survival horror ipsum",
  "cozy": "Cozy gaming ipsum",
  "space": "Space opera ipsum"
} as const

export type IpsumStyle = string
type Line = readonly [french: string, english: string]

type SentencePool = {
  sentences: readonly string[]
  settings: readonly string[]
  observations: readonly string[]
}

function bilingualPool(sentences: readonly Line[], settings: Line, observations: Line) {
  function localize(language: 0 | 1): SentencePool {
    return {
      sentences: sentences.map((sentence) => sentence[language]),
      settings: settings[language].split('|'),
      observations: observations[language].split('|'),
    }
  }

  return [localize(0), localize(1)] as const
}

const classicIpsum: SentencePool = {
  sentences: loremSentences,
  settings: 'Praesent vitae risus|Sub finibus arcu|In hac habitasse platea|Post tempus mauris|Nunc ante vestibulum|Ad posuere neque|In varius erat|Etiam in justo|Dum feugiat orci crescit'.split('|'),
  observations: 'viverra ligula sed est aenean|aliquam volutpat integer a mattis lectus|semper mauris eget orci pellentesque|lacus suscipit libero nec augue finibus|nibh convallis ut felis interdum|enim varius dapibus arcu et blandit|posuere lectus nec dolor aliquet|lacinia tellus non mi sagittis|tincidunt metus quis lorem ultrices'.split('|'),
}

const ipsumThemes: Readonly<Partial<Record<string, readonly [SentencePool, SentencePool]>>> = {
  batman: bilingualPool(
    [
      ["Minuit sonne au-dessus des toits détrempés.", "Midnight strikes above the rain-soaked rooftops."],
      ["Les gargouilles veillent sur une ville sans sommeil.", "Gargoyles watch over a city that never sleeps."],
      ["Sous la pluie, une silhouette encapuchonnée longe les corniches.", "A hooded figure crosses the ledges in the rain."],
      ["Un projecteur balaie les nuages, puis s’éteint.", "A searchlight sweeps the clouds, then goes dark."],
      ["Un coup de fil anonyme désigne un entrepôt sur les quais.", "An anonymous call points to a warehouse on the docks."],
      ["Dans une ruelle, une empreinte mène à une porte condamnée.", "In an alley, a footprint leads to a boarded-up door."],
      ["Une cape noire disparaît derrière le cadran de la vieille horloge.", "A black cape vanishes behind the face of the old clock."],
      ["Le dossier attendra l’aube, mais la ville a encore besoin de sa sentinelle.", "The case can wait until dawn, but the city still needs its sentinel."],
      ["Au loin, la sirène d’une patrouille se mêle au bruit de la pluie.", "A patrol siren mingles with the sound of rain in the distance."],
      ["Les rues semblent calmes jusqu’au prochain appel.", "The streets seem quiet until the next call."],
      ["Un magnétophone grésille derrière la cloison du vieux tribunal.", "A tape recorder crackles behind the wall of the old courthouse."],
      ["Une pièce manque dans le dossier classé vingt ans plus tôt.", "One page is missing from the case file closed twenty years ago."],
      ["Les derniers passagers regardent la pluie à travers la vitre du tramway.", "The last passengers watch the rain through the tram window."],
      ["Le gardien de nuit a laissé un thermos et deux chaises près du portail.", "The night watchman left a flask and two chairs by the gate."],
      ["Sur le plan du quartier, trois rues portent une croix rouge.", "Three streets on the district map are marked with a red cross."],
      ["Un témoin remet son manteau et traverse la place sans se retourner.", "A witness puts on their coat and crosses the square without looking back."],
      ["Le masque repose près d’une pile de journaux jaunis.", "The mask rests beside a stack of yellowed newspapers."],
      ["À l’aube, quelqu’un rend discrètement le carnet au commissariat.", "At dawn, someone quietly returns the notebook to the police station."],
    ],
    [
      "Au pied du beffroi|Sous la verrière dépolie|Derrière les ateliers du tram|Dans le passage des imprimeurs|En haut des marches du tribunal|À l’entrée du tunnel inondé|Au bout d’une impasse|À l’abri d’un porche|Sous les arches du marché",
      "At the foot of the bell tower|Beneath the frosted glass roof|Behind the tram workshops|In the printers’ passage|At the top of the courthouse steps|At the mouth of the flooded tunnel|At the end of a dead-end street|Under a sheltered doorway|Beneath the market arches",
    ],
    [
      "un lampadaire éclaire un message écrit à la craie|un sac vide oscille au bout d’une corde|un billet plié porte le cachet du journal du matin|un témoin vérifie l’heure sur une montre fendue|un scellé récent recouvre une ancienne inscription|une grille ouverte donne sur un escalier de service|un reflet trahit la présence d’une autre silhouette|un plan d’égout attend sous une brique|une boutique éteinte abrite encore un poste de radio",
      "a streetlight illuminates a message written in chalk|an empty bag swings from a rope|a folded note bears the morning paper’s stamp|a witness checks the time on a cracked watch|a fresh seal covers an old inscription|an open gate reveals a service stairwell|a reflection gives away another figure|a sewer map waits beneath a brick|a dark shop still houses a radio",
    ],
  ),
  rpg: bilingualPool(
    [
      ["La caravane atteint le dernier village avant le donjon.", "The caravan reaches the last village before the dungeon."],
      ["Le feu de la taverne éclaire une carte couverte de runes.", "The tavern fire lights up a map covered in runes."],
      ["Le groupe fait halte sous les ruines d’une tour oubliée.", "The party stops beneath the ruins of a forgotten tower."],
      ["La soigneuse répartit les potions avant le prochain combat.", "The healer hands out potions before the next fight."],
      ["Un coffre piégé cache une recette de forge rare.", "A trapped chest holds a rare smithing recipe."],
      ["Le marchand échange des provisions contre un fragment de cristal.", "The merchant trades supplies for a crystal shard."],
      ["Le journal de quêtes signale un passage secret près de la rivière.", "The quest journal marks a secret passage near the river."],
      ["Le groupe part à l’aube, avec assez de vivres pour deux jours.", "The party leaves at dawn with enough food for two days."],
      ["Il ne manque plus qu’un indice pour réveiller la pierre de téléportation.", "Only one clue remains before the teleport stone awakens."],
      ["Le camp se prépare à une nuit de garde.", "The camp prepares for a night on watch."],
      ["Un cartographe échange sa dernière boussole contre un repas chaud.", "A cartographer trades their last compass for a hot meal."],
      ["Les chevaux refusent de franchir le cercle de pierres levées.", "The horses refuse to cross the standing stone circle."],
      ["La première énigme s’ouvre sur le dessin d’une couronne fendue.", "The first riddle begins with a drawing of a shattered crown."],
      ["Une nouvelle compétence se débloque après la livraison du remède.", "A new skill unlocks after the remedy is delivered."],
      ["Le mage a promis de garder un emplacement libre pour le prochain sort.", "The mage promised to keep a slot free for the next spell."],
      ["Les villageois suspendent des rubans au portail pour remercier les voyageurs.", "The villagers hang ribbons on the gate to thank the travelers."],
      ["Le forgeron réclame un jour de plus pour finir l’armure.", "The smith asks for one more day to finish the armor."],
      ["Le pont s’abaisse lorsque les deux statues retrouvent leur regard.", "The bridge lowers when the two statues regain their gaze."],
    ],
    [
      "À la lisière du bois|Près de la fontaine tarie|Au bord de la route des pèlerins|Sous le vieux pont de pierre|Devant le banc du forgeron|Sur le marché des herboristes|Au pied de la falaise|Entre deux tentes du camp|Dans la cour de l’abbaye",
      "At the edge of the woods|Beside the dry fountain|Along the pilgrims’ road|Under the old stone bridge|By the smith’s bench|At the herbalists’ market|At the foot of the cliff|Between two camp tents|In the abbey courtyard",
    ],
    [
      "une quête annexe commence avec une lettre déchirée|un enfant vend des talismans de bois flotté|un compagnon reconnaît le symbole de sa guilde|un marchand déballe enfin ses objets rares|une dalle s’illumine au contact d’un cristal|une apprentie demande conseil sur une recette ratée|des empreintes de sabots contournent un piège|un barde propose d’échanger une histoire contre une corde|on entend un familier gratter sous les pierres",
      "a side quest starts with a torn letter|a child sells driftwood talismans|a companion recognizes their guild’s emblem|a trader finally unpacks their rare items|a flagstone lights up when touched by a crystal|an apprentice asks for advice on a failed recipe|hoofprints circle around a trap|a bard offers to trade a story for a rope|a familiar can be heard scratching beneath the stones",
    ],
  ),
  fps: bilingualPool(
    [
      ["La manche débute dans un hangar plongé dans le brouillard.", "The round begins in a fogbound hangar."],
      ["L’équipe se retrouve au point de départ pour le dernier round.", "The team regroups at spawn for the final round."],
      ["Le compte à rebours se termine devant les portes du complexe.", "The countdown ends outside the compound gates."],
      ["Une grenade fumigène masque le couloir central.", "A smoke grenade obscures the central corridor."],
      ["Le bruit d’un rechargement trahit une rotation tardive.", "The sound of a reload gives away a late rotation."],
      ["Le joueur en couverture annonce que l’objectif est libre.", "The covering player calls that the objective is clear."],
      ["La mini-carte révèle une ouverture sur le flanc gauche.", "The minimap reveals an opening on the left flank."],
      ["Le chrono s’arrête à une seconde de la fin.", "The timer stops with one second left."],
      ["Les statistiques de la manche s’affichent avant le changement de côté.", "Round stats appear before the sides switch."],
      ["Le point se joue sur la dernière action.", "The point comes down to the final play."],
      ["Le tableau affiche une égalité parfaite avant la prolongation.", "The scoreboard shows a perfect tie before overtime."],
      ["Le joueur remplaçant rejoint le lobby à l’instant où la carte se charge.", "The substitute player joins the lobby just as the map loads."],
      ["Le replay montre un duel réglé au dernier pixel.", "The replay shows a duel decided by a single pixel."],
      ["Une courte pause rend le calme aux échanges sur le canal vocal.", "A short break restores calm to the voice channel."],
      ["Le chef d’équipe annonce un nouveau rôle pour la prochaine manche.", "The team captain announces a new role for the next round."],
      ["Le premier joueur à réapparaître a déjà repéré la nouvelle zone.", "The first player to respawn has already spotted the new zone."],
      ["Le marqueur change de couleur sous les yeux du commentateur.", "The marker changes color before the commentator's eyes."],
      ["La carte s’affiche brièvement avant de céder la place aux résultats.", "The map appears briefly before giving way to the results."],
    ],
    [
      "Sur la carte d’entraînement|Dans le mode spectateur|Au début de la deuxième manche|Au retour de la pause|Juste avant la prolongation|Pendant la préparation de l’équipe|Sur le dernier replay|À l’approche du point de contrôle|Au lancement d’une nouvelle partie",
      "On the training map|In spectator mode|At the start of round two|After the break|Just before overtime|During the team warm-up|In the final replay|Near the checkpoint|As a new match begins",
    ],
    [
      "le chrono se fige une fraction de seconde|un joueur retrouve son viseur habituel|le chat salue un beau sauvetage|le commentaire n’arrive plus à suivre les changements d’objectif|une notification signale un nouveau record personnel|le public réagit au changement de classement|l’équipe tente de comprendre une déconnexion|un joueur annonce qu’il reprend son rôle de soutien|un logo géant masque momentanément le score",
      "the clock freezes for a split second|a player gets their usual crosshair back|chat cheers a great save|the commentary struggles to keep up with the changing objective|a notification marks a new personal best|the crowd reacts to a change in the standings|the team tries to make sense of a disconnect|a player announces a return to their support role|a giant logo briefly covers the score",
    ],
  ),
  arcade: bilingualPool(
    [
      ["La borne s’allume et le compte à rebours clignote en pixels.", "The cabinet powers up and the countdown blinks in pixels."],
      ["Le deuxième niveau débute sur une piste aux couleurs néon.", "The second level opens on a neon track."],
      ["Le tableau des scores attire les joueurs au fond de la salle.", "The leaderboard draws players to the back of the arcade."],
      ["Un saut parfait débloque la salle bonus.", "A perfect jump unlocks the bonus room."],
      ["Le combo tient malgré une manette fatiguée.", "The combo holds despite a worn-out joystick."],
      ["La dernière pièce roule sous une plateforme mobile.", "The last coin rolls beneath a moving platform."],
      ["La musique chiptune accélère quand le multiplicateur grimpe.", "The chiptune speeds up as the multiplier climbs."],
      ["Trois initiales s’ajoutent au tableau des records.", "Three initials go up on the high-score board."],
      ["Le message « Continue ? » apparaît avec un seul crédit restant.", "The continue prompt appears with one credit left."],
      ["La partie suivante démarre avant même que l’écran ne s’éteigne.", "The next game starts before the screen even fades."],
      ["Un fantôme en pixels traverse l’écran de démonstration.", "A pixel ghost drifts across the attract screen."],
      ["Le ressort du bouton rouge grince à chaque saut.", "The red button spring squeaks with every jump."],
      ["Le dernier virage se négocie sur une piste faite de cases lumineuses.", "The last turn takes place on a track made of glowing tiles."],
      ["Une rangée de briques disparaît dans une pluie d’étoiles carrées.", "A row of bricks vanishes in a shower of square stars."],
      ["La borne voisine diffuse une mélodie sans basses.", "The cabinet next door plays a tune with no bass."],
      ["Le mode deux joueurs commence par un tirage au sort.", "Two-player mode opens with a coin toss."],
      ["La machine à tickets s’emballe au premier record de la soirée.", "The ticket machine goes wild at the first high score of the night."],
      ["Une seconde vie s’affiche pile au moment où le joystick lâche.", "An extra life appears just as the joystick gives out."],
    ],
    [
      "Au premier écran bonus|Dans la dernière salle|Au milieu de la piste|Sur la borne près de l’entrée|Entre deux tableaux|À l’affichage du record|Quand le tempo monte|Pendant la partie en duo|À quelques points du meilleur score",
      "In the first bonus screen|In the final room|Halfway down the track|On the cabinet by the entrance|Between stages|As the high score appears|When the tempo picks up|During two-player mode|A few points short of the high score",
    ],
    [
      "une mélodie à huit bits annonce un changement inattendu|une étoile en pixels s’allume dans le coin droit|le compteur clignote avant de repartir|un obstacle se transforme en case bonus|une animation se lance à contretemps|le dernier crédit donne droit à un essai inattendu|la palette passe au rose et au vert menthe|un personnage ressort par le côté opposé de l’écran|le premier joueur lâche la manette pour encourager le second",
      "an eight-bit tune signals an unexpected change|a pixel star lights up in the right corner|the counter blinks before starting again|an obstacle turns into a bonus tile|an animation starts a beat late|the last credit buys an unexpected attempt|the palette switches to pink and mint green|a character reappears on the opposite edge of the screen|the first player puts down the controller to cheer on the second",
    ],
  ),
  cyberpunk: bilingualPool(
    [
      ["Au marché de nuit, les néons se reflètent sur les implants chromés.", "At the night market, neon reflects off chrome implants."],
      ["Le vieux métro repasse sous les tours de verre.", "The old subway runs beneath the glass towers."],
      ["Les coursiers récupèrent leurs missions dans un café hors réseau.", "Couriers pick up their jobs in an off-grid cafe."],
      ["Une capsule mémoire change de main près du quai.", "A memory capsule changes hands by the platform."],
      ["Un drone de livraison se trompe d’étage et déclenche une alerte.", "A delivery drone stops on the wrong floor and trips an alarm."],
      ["Un écran fissuré affiche les annonces du marché clandestin.", "A cracked screen displays the underground market listings."],
      ["L’ascenseur ne répond plus depuis la dernière mise à jour.", "The elevator has stopped responding since the last update."],
      ["La pluie recouvre les écrans publicitaires avant le lever du jour.", "Rain washes over the advertising screens before dawn."],
      ["Le prochain contrat attendra que le quartier retrouve du courant.", "The next job will wait until the district has power again."],
      ["Les feux du monorail s’effacent derrière le brouillard.", "The monorail lights fade into the fog."],
      ["Une imprimante fatiguée recrache un ticket couvert de caractères erronés.", "A tired printer spits out a ticket covered in garbled characters."],
      ["La pluie fait grésiller le dernier kiosque encore ouvert.", "Rain makes the last open kiosk crackle."],
      ["Le vendeur de batteries troque ses prix contre des messages codés.", "The battery seller replaces their prices with coded messages."],
      ["Un implant de démonstration rejoue en boucle le même souvenir d’enfance.", "A demo implant keeps replaying the same childhood memory."],
      ["La vitre intelligente affiche encore la météo de la veille.", "The smart window still shows yesterday's weather."],
      ["Une enseigne publicitaire bascule en mode silencieux au passage du tram.", "A billboard slips into silent mode as the tram passes."],
      ["Le kiosque prête des parapluies aux piétons qui désactivent la publicité.", "The kiosk lends umbrellas to pedestrians who turn off the advertising."],
      ["Un réparateur offre du thé pendant que le moniteur retrouve ses couleurs.", "A repair technician offers tea while the monitor gets its colors back."],
    ],
    [
      "À la sortie de la station|Dans le marché couvert|Au dernier étage du parking|Sous les tubes du chauffage urbain|Derrière les restaurants automatiques|Dans une galerie hors réseau|À l’abri d’un panneau publicitaire|Près du comptoir des réparations|Sur le toit d’un immeuble de bureaux",
      "Outside the station|Inside the covered market|On the top floor of the parking garage|Beneath the district heating pipes|Behind the automated restaurants|In an off-grid arcade|In the shelter of a billboard|Near the repair counter|On the roof of an office block",
    ],
    [
      "un terminal troque une adresse contre une minute de calcul|la borne d’accès accepte encore les jetons du siècle dernier|un livreur attend que sa carte se recharge|une interface projette des sous-titres que personne ne lit|un couple compare le prix de deux voix de synthèse|une cabine distribue des badges qui expirent au matin|un vendeur protège ses circuits avec des nappes en plastique|la carte du quartier ignore une rue entière|une voix enregistrée annonce une arrivée déjà passée",
      "a terminal trades an address for a minute of processing time|an access kiosk still takes tokens from the last century|a courier waits for their map to reload|an interface projects subtitles nobody reads|a couple compare the prices of two synthetic voices|a booth hands out badges that expire in the morning|a vendor shields their circuits with plastic tablecloths|the district map overlooks an entire street|a recorded voice announces an arrival that has already happened",
    ],
  ),
  horror: bilingualPool(
    [
      ["La lampe torche dessine un cercle fragile dans le couloir.", "The flashlight draws a feeble circle in the hallway."],
      ["Un vieux sanatorium apparaît derrière la grille tordue.", "An old sanatorium comes into view behind the twisted gate."],
      ["Le générateur du sous-sol s’arrête juste après minuit.", "The basement generator stops just after midnight."],
      ["Une clef rouillée pend à l’intérieur d’une vitrine fendue.", "A rusty key hangs inside a cracked display case."],
      ["Des empreintes humides remontent un escalier sans lumière.", "Wet footprints lead up an unlit staircase."],
      ["Le poste de radio grésille, puis répète un numéro de chambre.", "The radio crackles and repeats a room number."],
      ["Une réserve de piles se trouve derrière une porte à code.", "A stash of batteries sits behind a keypad door."],
      ["La salle de sauvegarde est encore éclairée.", "The save room is still lit."],
      ["Au fond du couloir, la poignée tourne sans un bruit.", "At the end of the hallway, a handle turns without a sound."],
      ["La lumière ne tiendra plus longtemps.", "The light will not last much longer."],
      ["Une chanson très lente traverse la cloison de la chambre vide.", "A very slow song seeps through the wall of the empty room."],
      ["Le carnet reste ouvert à une date qui n’existe sur aucun calendrier.", "The notebook lies open at a date found on no calendar."],
      ["La caméra de surveillance montre un fauteuil qui change de place.", "The security camera shows an armchair moving between frames."],
      ["La poussière dessine un carré intact au milieu du parquet.", "The dust forms an untouched square in the middle of the floor."],
      ["Le téléphone sonne dans le bâtiment voisin depuis des heures.", "The phone in the building next door has been ringing for hours."],
      ["Les portes de l’ascenseur s’ouvrent avec un étage de retard.", "The elevator doors open one floor late."],
      ["L’horloge avance chaque fois que la lampe s’éteint.", "The clock jumps forward every time the lamp goes out."],
      ["De la buée apparaît sur la face intérieure du miroir.", "Condensation appears on the inside of the mirror."],
    ],
    [
      "Au bout du couloir peint en bleu|Près d’une issue condamnée|Dans l’arrière-salle du dispensaire|Sous le plafond éventré|Derrière les rideaux fermés|Sur le palier du deuxième étage|Au-delà de la porte vitrée|À l’endroit où la moquette s’arrête|Dans l’angle mort du moniteur",
      "At the end of the blue hallway|Beside a boarded-up exit|In the clinic’s back room|Beneath the broken ceiling|Behind the drawn curtains|On the second-floor landing|Beyond the glass door|Where the carpet ends|In the monitor’s blind spot",
    ],
    [
      "un voyant rouge clignote au rythme d’une respiration|un dessin montre la pièce sous un autre angle|des pas s’interrompent lorsque le silence revient|un message demande de laisser la clef sur la table|une ombre reste immobile malgré le mouvement de la lampe|une ampoule tiède est posée à côté de son culot|une note fraîche porte la date du lendemain|le bruit d’une chaise se répète derrière la cloison|une poignée couverte de buée refroidit brusquement",
      "a red light blinks in time with breathing|a drawing shows the room from another angle|footsteps stop when the silence returns|a message asks for the key to be left on the table|a shadow stays still as the flashlight moves|a warm bulb sits beside its socket|a fresh note bears tomorrow’s date|the sound of a chair repeats behind the wall|a misted door handle suddenly grows cold",
    ],
  ),
  cozy: bilingualPool(
    [
      ["La ferme se réveille au son d’une pluie légère.", "The farm wakes to the sound of gentle rain."],
      ["Le marché du village ouvre autour de la fontaine.", "The village market opens around the fountain."],
      ["Les premières fleurs du printemps bordent le sentier de pêche.", "The first spring flowers line the path to the fishing pond."],
      ["Le panier contient des fraises, du miel et trois œufs encore chauds.", "The basket holds strawberries, honey and three eggs still warm."],
      ["Un voisin apporte une recette en échange de quelques tomates.", "A neighbor brings a recipe in exchange for some tomatoes."],
      ["Un chat tigré s’endort sur la planche de bricolage.", "A tabby cat falls asleep on the crafting bench."],
      ["Le facteur dépose des graines de tournesol dans la boîte aux lettres.", "The mail carrier leaves sunflower seeds in the mailbox."],
      ["Il reste juste assez de temps pour arroser les plantes avant le dîner.", "There is just enough time to water the plants before dinner."],
      ["La place du village se vide doucement au coucher du soleil.", "The village square slowly empties at sunset."],
      ["La journée se termine avec une tisane sur le perron.", "The day ends with a cup of tea on the porch."],
      ["Une enfant échange un coquillage contre une pomme brillante.", "A child trades a seashell for a shiny apple."],
      ["La première miche sort du four juste avant l’averse.", "The first loaf comes out of the oven just before the shower."],
      ["La cabane se remplit de lumière quand le rideau est enfin réparé.", "The cabin fills with light when the curtain is finally mended."],
      ["Le concours de soupes attire même les visiteurs de la vallée voisine.", "The soup contest draws visitors from the next valley over."],
      ["On accroche les lampions avant de sortir la nappe à carreaux.", "The lanterns go up before the checkered tablecloth comes out."],
      ["Deux canetons suivent le ponton jusqu’au carré de menthe.", "Two ducklings follow the boardwalk to the mint patch."],
      ["La collection de cailloux a enfin sa propre étagère.", "The pebble collection finally gets its own shelf."],
      ["Les pommes de pin sèchent sur le rebord de la fenêtre.", "Pinecones dry on the windowsill."],
    ],
    [
      "Devant la serre|À l’ombre du pommier|Au bord de l’étang|Près de la boîte aux lettres|Dans le jardin partagé|À la table du marché|Entre la grange et le moulin|Dans la cour pavée|Sous les guirlandes du village",
      "In front of the greenhouse|In the shade of the apple tree|By the pond|Beside the mailbox|In the community garden|At the market table|Between the barn and the mill|In the cobbled courtyard|Beneath the village bunting",
    ],
    [
      "un panier de graines attend les nouveaux jardiniers|une voisine distribue des verres de sirop|un vieux banc reçoit une couche de peinture bleue|un chaton se cache derrière un pot de basilic|deux amis comptent les boutons pour leur prochain ouvrage|une guirlande de papier sèche au soleil|la recette du jour contient un ingrédient surprise|un panneau annonce un échange de boutures|une petite étagère accueille des livres à emprunter",
      "a basket of seeds waits for new gardeners|a neighbor hands out glasses of cordial|an old bench gets a coat of blue paint|a kitten hides behind a pot of basil|two friends count buttons for their next project|a paper garland dries in the sun|today’s recipe contains a surprise ingredient|a sign announces a cutting swap|a small shelf holds books to borrow",
    ],
  ),
  space: bilingualPool(
    [
      ["Une frégate sort de l’hyperespace au-dessus d’une lune glacée.", "A frigate drops out of hyperspace above an icy moon."],
      ["La station d’exploration attend sa relève au bord de la nébuleuse.", "The research station waits for its relief crew at the edge of the nebula."],
      ["La navette décolle avant le passage de la tempête solaire.", "The shuttle lifts off ahead of the solar storm."],
      ["Le scanner détecte une balise sous la croûte de glace.", "The scanner detects a beacon beneath the ice."],
      ["La soute contient de quoi réparer deux drones d’exploration.", "The cargo bay holds enough parts to repair two survey drones."],
      ["Un message brouillé indique un quai de ravitaillement libre.", "A garbled message identifies an open refueling dock."],
      ["L’équipage recalibre la carte stellaire après une déviation imprévue.", "The crew recalibrates the star chart after an unexpected detour."],
      ["Le prochain saut est prévu au lever de la seconde lune.", "The next jump is scheduled for second moonrise."],
      ["Le capitaine note la découverte avant de quitter l’orbite.", "The captain records the discovery before leaving orbit."],
      ["Les hublots s’illuminent quand la station rallume ses balises.", "The portholes light up as the station switches its beacons back on."],
      ["Le robot de bord range les échantillons par couleur plutôt que par masse.", "The onboard robot sorts samples by color instead of mass."],
      ["Le premier message de la colonie tient sur trois lignes.", "The first message from the colony fits on three lines."],
      ["L’ingénieure a fixé une vieille photo au-dessus du tableau de bord.", "The engineer has pinned an old photo above the dashboard."],
      ["Un nuage de particules traverse les anneaux de la planète.", "A cloud of particles crosses the planet's rings."],
      ["Le télescope attend que le satellite sorte de l’ombre.", "The telescope waits for the satellite to emerge from the shadows."],
      ["Le module de retour transporte un jardin sous un dôme transparent.", "The return module carries a garden under a clear dome."],
      ["Une fenêtre de lancement s’ouvre après deux cycles d’attente.", "A launch window opens after two cycles of waiting."],
      ["La cantine sert le petit déjeuner à l’heure de la station voisine.", "The mess hall serves breakfast on the neighboring station's time."],
    ],
    [
      "Dans le hangar pressurisé|À l’aplomb des anneaux|Pendant le quart de nuit|Près de la balise de guidage|Au bord de la zone éclairée|Sur la passerelle d’observation|À l’entrée du sas|À mi-chemin de la station|Dans l’ombre du relais orbital",
      "In the pressurized hangar|Directly above the rings|During the night shift|Beside the guidance beacon|At the edge of the illuminated zone|On the observation deck|At the airlock entrance|Halfway to the station|In the shadow of the orbital relay",
    ],
    [
      "un capteur signale un changement de lumière inattendu|une caisse d’échantillons révèle la signature d’un ancien voyage|l’équipe écoute une fréquence abandonnée depuis longtemps|un drone de reconnaissance transmet une image prise à l’envers|le journal de bord se remplit de nouvelles mesures|un signal faible réveille le moniteur de secours|un pilote corrige l’heure d’arrivée sur l’écran public|un module automatique vérifie le dernier échantillon de glace|une carte montre une balise absente du catalogue",
      "a sensor reports an unexpected change in light|a sample crate shows signs of a previous voyage|the crew listens to a frequency abandoned long ago|a survey drone sends an upside-down image|the log fills with new readings|a weak signal wakes the backup monitor|a pilot adjusts the arrival time on the public display|an automated module checks the latest ice sample|a map shows a beacon missing from the catalog",
    ],
  ),
}

type StyleGroup = {
  settings: readonly string[][]
  observations: readonly string[][]
  themes: Record<string, { title: string; settings: readonly string[][]; observations: readonly string[][] }>
}

const popCulture: readonly { label: string; group: StyleGroup }[] = [
  { label: 'Films des années 80', group: filmsIpsum },
  { label: 'Animés et mangas', group: animeIpsum },
  { label: 'Séries TV', group: seriesIpsum },
]

export const ipsumStyleGroups = [
  { label: 'Classique et gaming', styles: Object.entries(originalIpsumStyles) },
  ...popCulture.map(({ label, group }) => ({
    label,
    styles: Object.entries(group.themes).map(([id, theme]): [string, string] => [id, theme.title]),
  })),
]

export const ipsumStyles: Readonly<Record<IpsumStyle, string>> = Object.fromEntries(
  ipsumStyleGroups.flatMap(({ styles }) => styles),
)

const popCulturePools = new Map(
  popCulture.flatMap(({ group }) => Object.entries(group.themes).map(([id, theme]) => {
    const localize = (language: 0 | 1): SentencePool => ({
      sentences: [],
      settings: [...theme.settings, ...group.settings].map((pair) => pair[language]),
      observations: [...theme.observations, ...group.observations].map((pair) => pair[language]),
    })
    return [id, [localize(0), localize(1)] as const] as const
  })),
)
