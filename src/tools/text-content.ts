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

export function loremIpsum(count: number) {
  return paragraphs(count, (index) => {
    const pool = [...loremSentences]
    const sentences = Array.from({ length: index === 0 ? 3 : 4 }, () =>
      pool.splice(Math.floor(Math.random() * pool.length), 1)[0],
    )
    return [...(index === 0 ? [loremOpening] : []), ...sentences].join(' ')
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
