export type AnagramLanguage = 'fr' | 'en'

const wordLists: Record<AnagramLanguage, string> = {
  fr: `aile aimer air alarme album alchimie aller ami amour an ange animal anneau arbre arc arme art artiste astre aventure avion axe azur
  bague balle banane barbare base bateau belle bleu bois bombe bon bonjour bord bouche bras brume
  calme canal carte chat cheval chien ciel clé code coffre coeur combat comète conte cor corbeau corsaire cosmos coup cour couronne cristal
  dame danse date de demain démon dragon du duel eau écho écran éclair éclat école écume elf elfe énigme épée espace espoir été étoile étrange
  face fantôme feu flamme fleur flûte force forêt fort fou four futur
  galaxie game géant glace gloire grand gris guerre guide héros histoire hiver homme horizon hôtel
  idée île image indice insecte instant iris ivoire jade jardin jeu joie jour juge jungle
  karma lab lac lame lampe lance langue lapin larme le légende lettre lien lion livre loup lune lumière
  magie mage main maison maître mare marge marin masque matin mer mère métal mine minute miroir mode monde monstre montagne mort mot moteur mousse mur
  nage nature navire neige ninja niche nom noir note nuit nuage
  océan oeil ombre or oracle ordre orge orme outil ours
  page palais panda parole partie patrie paix peau peigne perle personne peur phare pièce pierre pirate planète plage pluie plume poème point poisson porte potion pour pouvoir prince prix
  quête qui race rage rayon rêve reine retour rire ris rivière robot roi ronde rose roue rouge route rune
  sage sable sac salut sang secret seigneur sens serpent silence soleil son sort source souris sport statue style sucre suite super
  table taille terre texte thème tigre time titre ton tour train trésor trois trône truc
  univers utile valeur vallée vent ver verre vie vidéo ville vin violet visage voix voyage vrai vue
  wagon web xylophone yack yoga zone`,
  en: `able about ace act action adventure age air alarm alien all alpha amber angel anger angle animal ant apple arc arena arm army art ash atom aura
  back bag ball banana band battle bear beast bed bee bell best bird black blade blue board boat book boss box brain brave bread bright brother brown bug build burn
  calm camp can candy cape card care cat cave chain chair chance chaos charm chase chess chest child circle city clan clear clock cloud code cold color comet cool core cosmic count crown crystal
  dark day dawn deep demon desk diamond dice dirty dog door dragon dream drift drop dust
  eagle earth east easy echo edge elf end energy engine enlist epic era evil eye
  face fair fame fan far fast fate fear field fight fire first fish flag flame flash fleet flight flower food force forest form fox free friend frost future
  game gate ghost giant girl glass glow gold good great green ground guard guide gun
  hand hard hate hater heart hero hidden high hill home hope horse hot hour house hunter
  ice idea image inlets iron island item
  jade jewel join joy jump jungle just
  key king knight knowledge
  lab lake land laser late laugh leaf legend letter level life light line lion list listen live long look lord lost love luck lunar
  machine magic mage main maker man map mare mark mask master matter me mint mirror moon more mouse move music mystery
  name near neon nest new nice night ninja noise north note nova number
  oak ocean of old one open orange order other out owl
  page paint pair palace panda party path peace pearl person pet phoenix piece pilot pirate pixel planet play point power prince prize puzzle
  queen quest quiet quick
  race rain rank raven read red return rich ride ring rise river road robot rock rogue role room root rose round royal rule run
  sage sail salt sand save score sea search secret seed seek shadow shape share shield ship shore short show side silent silver simple sky sleep slow snow solar song soul sound space speed spell spider spirit star steel stone storm story stream strong sun sword system
  table tale team tech temple ten text theme thing tiger time tinsel tiny tool top tower train treasure tree trick true tune turn
  ultra under union unit universe use
  value valley veil very view village vile violet vision void voice
  wall wander war warm water wave web west wheel white wild wind wing winner winter wise wolf word world
  xenon yellow yes young zero zone`,
}

export function anagramLetters(input: string): string {
  return input.toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]/g, '')
}

function letterCounts(value: string) {
  const counts = new Uint8Array(26)
  for (const letter of value) counts[letter.charCodeAt(0) - 97]++
  return counts
}

function subtract(source: Uint8Array, value: Uint8Array): Uint8Array | undefined {
  const result = source.slice()
  for (let i = 0; i < 26; i++) {
    if (value[i] > result[i]) return undefined
    result[i] -= value[i]
  }
  return result
}

function empty(value: Uint8Array) {
  return value.every((count) => count === 0)
}

const dictionaries = Object.fromEntries((['fr', 'en'] as const).map((language) => [
  language,
  [...new Set(wordLists[language].split(/\s+/).filter(Boolean))].map((word) => ({
    word,
    letters: anagramLetters(word),
    counts: letterCounts(anagramLetters(word)),
  })),
])) as Record<AnagramLanguage, Array<{ word: string; letters: string; counts: Uint8Array }>>

export function dictionaryAnagrams(input: string, language: AnagramLanguage, maxWords: 1 | 2 = 2, limit = 40): string[] {
  const letters = anagramLetters(input)
  if (letters.length < 2 || letters.length > 18) return []
  const inputCounts = letterCounts(letters)
  const candidates = dictionaries[language].filter(({ letters: word, counts }) =>
    word.length >= 2 && word.length <= letters.length && subtract(inputCounts, counts),
  )
  const results: string[] = []
  const seen = new Set<string>()
  function add(value: string) {
    if (anagramLetters(value) === letters && value.toLocaleLowerCase(language) === input.trim().toLocaleLowerCase(language)) return
    if (!seen.has(value)) { seen.add(value); results.push(value) }
  }

  for (const candidate of candidates) {
    if (candidate.letters.length === letters.length) add(candidate.word)
  }
  if (maxWords === 2) {
    for (let i = 0; i < candidates.length; i++) {
      const remainder = subtract(inputCounts, candidates[i].counts)
      if (!remainder) continue
      for (let j = i; j < candidates.length; j++) {
        const remaining = subtract(remainder, candidates[j].counts)
        if (remaining && empty(remaining)) {
          add(`${candidates[i].word} ${candidates[j].word}`)
        }
      }
    }
  }
  return results.slice(0, limit)
}

function score(value: string) {
  let penalty = 0
  let run = 0
  let lastVowel = false
  for (let i = 0; i < value.length; i++) {
    const vowel = /[aeiouy]/.test(value[i])
    run = i > 0 && vowel === lastVowel ? run + 1 : 1
    penalty += Math.max(0, run - 2) * 2
    lastVowel = vowel
  }
  return penalty
}

export function creativeAnagrams(input: string, variant = 0, limit = 24): string[] {
  const letters = anagramLetters(input)
  if (letters.length < 2 || letters.length > 18 || new Set(letters).size < 2) return []
  const results = new Set<string>()
  if (letters.length <= 6) {
    const counts = letterCounts(letters)
    function walk(prefix: string) {
      if (prefix.length === letters.length) {
        if (prefix !== letters) results.add(prefix)
        return
      }
      for (let i = 0; i < 26; i++) {
        if (!counts[i]) continue
        counts[i]--
        walk(prefix + String.fromCharCode(i + 97))
        counts[i]++
      }
    }
    walk('')
  } else {
    let seed = 2166136261
    for (const char of `${letters}:${variant}`) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619) >>> 0
    for (let attempt = 0; attempt < 900 && results.size < limit * 8; attempt++) {
      const chars = [...letters]
      for (let i = chars.length - 1; i > 0; i--) {
        seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5
        const j = (seed >>> 0) % (i + 1)
        ;[chars[i], chars[j]] = [chars[j], chars[i]]
      }
      const result = chars.join('')
      if (result !== letters) results.add(result)
    }
  }
  return [...results].sort((a, b) => score(a) - score(b) || a.localeCompare(b)).slice(0, limit)
}
