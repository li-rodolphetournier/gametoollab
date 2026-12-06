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

function pickDistinct<T>(items: readonly T[], count: number) {
  const pool = [...items]
  return Array.from({ length: count }, () =>
    pool.splice(Math.floor(Math.random() * pool.length), 1)[0],
  )
}

export function loremIpsum(count: number, style: IpsumStyle = 'classic', locale = 'fr') {
  if (style === 'classic') {
    return paragraphs(count, (index) => {
      const sentences = pickDistinct(loremSentences, index === 0 ? 3 : 4)
      return [...(index === 0 ? [loremOpening] : []), ...sentences].join(' ')
    })
  }

  const theme = ipsumThemes[style]
  const language = locale.toLowerCase().split('-')[0] === 'fr' ? 0 : 1
  return paragraphs(count, () => [
    pick(theme.openings),
    ...pickDistinct(theme.events, 2),
    pick(theme.closings),
  ].map((line) => line[language]).join(' '))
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

export const ipsumStyles = {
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

export type IpsumStyle = keyof typeof ipsumStyles
type Line = readonly [french: string, english: string]

type Theme = {
  openings: readonly Line[]
  events: readonly Line[]
  closings: readonly Line[]
}

const ipsumThemes: Record<Exclude<IpsumStyle, 'classic'>, Theme> = {
  batman: {
    openings: [
      ["Minuit sonne au-dessus des toits détrempés.", "Midnight strikes above the rain-soaked rooftops."],
      ["Les gargouilles veillent sur une ville sans sommeil.", "Gargoyles watch over a city that never sleeps."],
      ["Sous la pluie, une silhouette encapuchonnée longe les corniches.", "A hooded figure crosses the ledges in the rain."],
    ],
    events: [
      ["Un projecteur balaie les nuages, puis s’éteint.", "A searchlight sweeps the clouds, then goes dark."],
      ["Un coup de fil anonyme désigne un entrepôt sur les quais.", "An anonymous call points to a warehouse on the docks."],
      ["Dans une ruelle, une empreinte mène à une porte condamnée.", "In an alley, a footprint leads to a boarded-up door."],
      ["Une cape noire disparaît derrière le cadran de la vieille horloge.", "A black cape vanishes behind the face of the old clock."],
    ],
    closings: [
      ["Le dossier attendra l’aube, mais la ville a encore besoin de sa sentinelle.", "The case can wait until dawn, but the city still needs its sentinel."],
      ["Au loin, la sirène d’une patrouille se mêle au bruit de la pluie.", "A patrol siren mingles with the sound of rain in the distance."],
      ["Les rues semblent calmes jusqu’au prochain appel.", "The streets seem quiet until the next call."],
    ],
  },
  rpg: {
    openings: [
      ["La caravane atteint le dernier village avant le donjon.", "The caravan reaches the last village before the dungeon."],
      ["Le feu de la taverne éclaire une carte couverte de runes.", "The tavern fire lights up a map covered in runes."],
      ["Le groupe fait halte sous les ruines d’une tour oubliée.", "The party stops beneath the ruins of a forgotten tower."],
    ],
    events: [
      ["La soigneuse répartit les potions avant le prochain combat.", "The healer hands out potions before the next fight."],
      ["Un coffre piégé cache une recette de forge rare.", "A trapped chest holds a rare smithing recipe."],
      ["Le marchand échange des provisions contre un fragment de cristal.", "The merchant trades supplies for a crystal shard."],
      ["Le journal de quêtes signale un passage secret près de la rivière.", "The quest journal marks a secret passage near the river."],
    ],
    closings: [
      ["Le groupe part à l’aube, avec assez de vivres pour deux jours.", "The party leaves at dawn with enough food for two days."],
      ["Il ne manque plus qu’un indice pour réveiller la pierre de téléportation.", "Only one clue remains before the teleport stone awakens."],
      ["Le camp se prépare à une nuit de garde.", "The camp prepares for a night on watch."],
    ],
  },
  fps: {
    openings: [
      ["La manche débute dans un hangar plongé dans le brouillard.", "The round begins in a fogbound hangar."],
      ["L’équipe se retrouve au point de départ pour le dernier round.", "The team regroups at spawn for the final round."],
      ["Le compte à rebours se termine devant les portes du complexe.", "The countdown ends outside the compound gates."],
    ],
    events: [
      ["Une grenade fumigène masque le couloir central.", "A smoke grenade obscures the central corridor."],
      ["Le bruit d’un rechargement trahit une rotation tardive.", "The sound of a reload gives away a late rotation."],
      ["Le joueur en couverture annonce que l’objectif est libre.", "The covering player calls that the objective is clear."],
      ["La mini-carte révèle une ouverture sur le flanc gauche.", "The minimap reveals an opening on the left flank."],
    ],
    closings: [
      ["Le chrono s’arrête à une seconde de la fin.", "The timer stops with one second left."],
      ["Les statistiques de la manche s’affichent avant le changement de côté.", "Round stats appear before the sides switch."],
      ["Le point se joue sur la dernière action.", "The point comes down to the final play."],
    ],
  },
  arcade: {
    openings: [
      ["La borne s’allume et le compte à rebours clignote en pixels.", "The cabinet powers up and the countdown blinks in pixels."],
      ["Le deuxième niveau débute sur une piste aux couleurs néon.", "The second level opens on a neon track."],
      ["Le tableau des scores attire les joueurs au fond de la salle.", "The leaderboard draws players to the back of the arcade."],
    ],
    events: [
      ["Un saut parfait débloque la salle bonus.", "A perfect jump unlocks the bonus room."],
      ["Le combo tient malgré une manette fatiguée.", "The combo holds despite a worn-out joystick."],
      ["La dernière pièce roule sous une plateforme mobile.", "The last coin rolls beneath a moving platform."],
      ["La musique chiptune accélère quand le multiplicateur grimpe.", "The chiptune speeds up as the multiplier climbs."],
    ],
    closings: [
      ["Trois initiales s’ajoutent au tableau des records.", "Three initials go up on the high-score board."],
      ["Le message « Continue ? » apparaît avec un seul crédit restant.", "The continue prompt appears with one credit left."],
      ["La partie suivante démarre avant même que l’écran ne s’éteigne.", "The next game starts before the screen even fades."],
    ],
  },
  cyberpunk: {
    openings: [
      ["Au marché de nuit, les néons se reflètent sur les implants chromés.", "At the night market, neon reflects off chrome implants."],
      ["Le vieux métro repasse sous les tours de verre.", "The old subway runs beneath the glass towers."],
      ["Les coursiers récupèrent leurs missions dans un café hors réseau.", "Couriers pick up their jobs in an off-grid cafe."],
    ],
    events: [
      ["Une capsule mémoire change de main près du quai.", "A memory capsule changes hands by the platform."],
      ["Un drone de livraison se trompe d’étage et déclenche une alerte.", "A delivery drone stops on the wrong floor and trips an alarm."],
      ["Un écran fissuré affiche les annonces du marché clandestin.", "A cracked screen displays the underground market listings."],
      ["L’ascenseur ne répond plus depuis la dernière mise à jour.", "The elevator has stopped responding since the last update."],
    ],
    closings: [
      ["La pluie recouvre les écrans publicitaires avant le lever du jour.", "Rain washes over the advertising screens before dawn."],
      ["Le prochain contrat attendra que le quartier retrouve du courant.", "The next job will wait until the district has power again."],
      ["Les feux du monorail s’effacent derrière le brouillard.", "The monorail lights fade into the fog."],
    ],
  },
  horror: {
    openings: [
      ["La lampe torche dessine un cercle fragile dans le couloir.", "The flashlight draws a feeble circle in the hallway."],
      ["Un vieux sanatorium apparaît derrière la grille tordue.", "An old sanatorium comes into view behind the twisted gate."],
      ["Le générateur du sous-sol s’arrête juste après minuit.", "The basement generator stops just after midnight."],
    ],
    events: [
      ["Une clef rouillée pend à l’intérieur d’une vitrine fendue.", "A rusty key hangs inside a cracked display case."],
      ["Des empreintes humides remontent un escalier sans lumière.", "Wet footprints lead up an unlit staircase."],
      ["Le poste de radio grésille, puis répète un numéro de chambre.", "The radio crackles and repeats a room number."],
      ["Une réserve de piles se trouve derrière une porte à code.", "A stash of batteries sits behind a keypad door."],
    ],
    closings: [
      ["La salle de sauvegarde est encore éclairée.", "The save room is still lit."],
      ["Au fond du couloir, la poignée tourne sans un bruit.", "At the end of the hallway, a handle turns without a sound."],
      ["La lumière ne tiendra plus longtemps.", "The light will not last much longer."],
    ],
  },
  cozy: {
    openings: [
      ["La ferme se réveille au son d’une pluie légère.", "The farm wakes to the sound of gentle rain."],
      ["Le marché du village ouvre autour de la fontaine.", "The village market opens around the fountain."],
      ["Les premières fleurs du printemps bordent le sentier de pêche.", "The first spring flowers line the path to the fishing pond."],
    ],
    events: [
      ["Le panier contient des fraises, du miel et trois œufs encore chauds.", "The basket holds strawberries, honey and three eggs still warm."],
      ["Un voisin apporte une recette en échange de quelques tomates.", "A neighbor brings a recipe in exchange for some tomatoes."],
      ["Un chat tigré s’endort sur la planche de bricolage.", "A tabby cat falls asleep on the crafting bench."],
      ["Le facteur dépose des graines de tournesol dans la boîte aux lettres.", "The mail carrier leaves sunflower seeds in the mailbox."],
    ],
    closings: [
      ["Il reste juste assez de temps pour arroser les plantes avant le dîner.", "There is just enough time to water the plants before dinner."],
      ["La place du village se vide doucement au coucher du soleil.", "The village square slowly empties at sunset."],
      ["La journée se termine avec une tisane sur le perron.", "The day ends with a cup of tea on the porch."],
    ],
  },
  space: {
    openings: [
      ["Une frégate sort de l’hyperespace au-dessus d’une lune glacée.", "A frigate drops out of hyperspace above an icy moon."],
      ["La station d’exploration attend sa relève au bord de la nébuleuse.", "The research station waits for its relief crew at the edge of the nebula."],
      ["La navette décolle avant le passage de la tempête solaire.", "The shuttle lifts off ahead of the solar storm."],
    ],
    events: [
      ["Le scanner détecte une balise sous la croûte de glace.", "The scanner detects a beacon beneath the ice."],
      ["La soute contient de quoi réparer deux drones d’exploration.", "The cargo bay holds enough parts to repair two survey drones."],
      ["Un message brouillé indique un quai de ravitaillement libre.", "A garbled message identifies an open refueling dock."],
      ["L’équipage recalibre la carte stellaire après une déviation imprévue.", "The crew recalibrates the star chart after an unexpected detour."],
    ],
    closings: [
      ["Le prochain saut est prévu au lever de la seconde lune.", "The next jump is scheduled for second moonrise."],
      ["Le capitaine note la découverte avant de quitter l’orbite.", "The captain records the discovery before leaving orbit."],
      ["Les hublots s’illuminent quand la station rallume ses balises.", "The portholes light up as the station switches its beacons back on."],
    ],
  },
}
