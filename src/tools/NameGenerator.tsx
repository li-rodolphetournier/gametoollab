'use client'

import { useLanguage } from './LanguageProvider'

import { useState } from 'react'

const usernameStyles = {
  fantasy: {
    prefixes: ['Astra', 'Lune', 'Sylve', 'Rune', 'Ombre', 'Éther', 'Draco', 'Brume'],
    suffixes: ['Lame', 'Forge', 'Griffe', 'Garde', 'Flamme', 'Cendre', 'Éclat', 'Songe'],
  },
  arcade: {
    prefixes: ['Pixel', 'Turbo', 'Combo', 'Retro', 'Neon', 'Bit', 'Glitch', 'Boost'],
    suffixes: ['Dash', 'Rush', 'Spark', 'Wave', 'Loop', 'Jump', 'Shift', 'Bonus'],
  },
  competitive: {
    prefixes: ['Clutch', 'Viper', 'Rift', 'Zero', 'Ace', 'Nova', 'Ghost', 'Storm'],
    suffixes: ['Strike', 'Scope', 'Pulse', 'Fang', 'Vex', 'Core', 'Shot', 'Prime'],
  },
}

const characterStyles = {
  'Fantasy': {
    prefixes: ['Aélis', 'Kaelor', 'Nym', 'Rhovan', 'Elara', 'Theryn', 'Maëlys', 'Vorik'],
    suffixes: ['des Brumes', 'de Hautecombe', 'aux Mille Runes', 'du Val-Cendré', 'la Lame d’Argent', 'des Hautes Marches', 'du Bois Noir', 'des Étoiles'],
  },
  'Science-fiction': {
    prefixes: ['Nova', 'Iona', 'Kaï', 'Soren', 'Lyra', 'Vega', 'Rin', 'Dax'],
    suffixes: ['Voss', 'Méridian', 'Kestrel', 'Janus', 'Orion', 'Helix', 'Nadir', 'Sagan'],
  },
  'Médiéval': {
    prefixes: ['Gautier', 'Isabeau', 'Milon', 'Aliénor', 'Renaud', 'Ysabelet', 'Perrin', 'Aubeline'],
    suffixes: ['de Montfaucon', 'de Valmont', 'le Veilleur', 'de Rochebrune', 'des Landes', 'de Clairval', 'de l’Orme', 'du Gué'],
  },
}

const clanStyles = {
  'Compétitif': {
    prefixes: ['Apex', 'Rival', 'Nova', 'Vortex', 'Iron', 'Pixel', 'Obsidian', 'Arc'],
    suffixes: ['Squad', 'Command', 'Crew', 'Strike', 'Vanguard', 'Collective', 'Unit', 'Tactics'],
  },
  'Guilde fantasy': {
    prefixes: ['Lune', 'Éclipse', 'Givre', 'Cendre', 'Émeraude', 'Griffe', 'Orage', 'Runes'],
    suffixes: ['Sentinelles', 'Confrérie', 'Veilleurs', 'Garde', 'Pacte', 'Légion', 'Ordre', 'Serment'],
  },
  'Arcade et détente': {
    prefixes: ['Turbo', 'Panda', 'Pixel', 'Potion', 'Combo', 'Biscuit', 'Loot', 'Mochi'],
    suffixes: ['Club', 'Crew', 'Party', 'Riders', 'Brigade', 'Collectif', 'Gang', 'Squad'],
  },
}

type WordSets = Record<string, { prefixes: string[]; suffixes: string[] }>

function clanTag(prefix: string, suffix: string) {
  return [prefix, suffix]
    .map((word) => word.normalize('NFD').replace(/[^a-z0-9]/gi, '').slice(0, 2))
    .join('')
    .toUpperCase()
}

function suggestions(words: WordSets[string], keyword: string, kind: GeneratorKind) {
  const clean = keyword.trim().replace(/[^\p{L}\p{N}]/gu, '')
  const candidates = (clean ? [clean] : words.prefixes).flatMap((prefix) =>
    words.suffixes.map((suffix) => ({
      name: kind === 'username' ? prefix + suffix : `${prefix} ${suffix}`,
      tag: kind === 'clan' ? clanTag(prefix, suffix) : undefined,
    })),
  )

  for (let index = candidates.length - 1; index > 0; index--) {
    const random = Math.floor(Math.random() * (index + 1))
    const current = candidates[index]
    candidates[index] = candidates[random]
    candidates[random] = current
  }
  return candidates.slice(0, 6)
}

type GeneratorKind = 'username' | 'character' | 'clan'

const configs = {
  username: {
    title: 'Générateur de pseudos',
    action: 'Générer des pseudos',
    placeholder: 'Ex. dragon',
    labels: { fantasy: 'Fantasy', arcade: 'Arcade', competitive: 'Compétitif' } as Record<string, string>,
    words: usernameStyles,
  },
  character: {
    title: 'Générateur de noms de personnages',
    action: 'Générer des noms de personnages',
    placeholder: 'Ex. Aélis',
    labels: {} as Record<string, string>,
    words: characterStyles,
  },
  clan: {
    title: 'Générateur de noms de clans',
    action: 'Générer des noms de clans',
    placeholder: 'Ex. Nova',
    labels: {} as Record<string, string>,
    words: clanStyles,
  },
}

export function NameGenerator() {
  return <Generator kind="username" />
}

export function CharacterNameGenerator() {
  return <Generator kind="character" />
}

export function ClanNameGenerator() {
  return <Generator kind="clan" />
}

function Generator({ kind }: { kind: GeneratorKind }) {
  const { t } = useLanguage()
  const config = configs[kind]
  const words: WordSets = config.words
  const [style, setStyle] = useState(Object.keys(words)[0])
  const [keyword, setKeyword] = useState('')
  const [names, setNames] = useState<ReturnType<typeof suggestions>>([])
  const [feedback, setFeedback] = useState('')

  async function copy(name: string) {
    try {
      await navigator.clipboard.writeText(name)
      setFeedback(t('{name} copié.', { name }))
    } catch {
      setFeedback(t("Copie automatique indisponible. Sélectionne le texte pour le copier."))
    }
  }

  return (
    <section className="panel" aria-label={t(config.title)}>
      <form onSubmit={(event) => {
        event.preventDefault()
        setNames(suggestions({ ...words[style], suffixes: words[style].suffixes.map((suffix) => t(suffix)) }, keyword, kind))
        setFeedback(t("Six nouvelles suggestions."))
      }}>
        <div className="fields">
          <label>Style
            <select value={style} onChange={(event) => setStyle(event.target.value)}>
              {Object.keys(words).map((value) => <option key={value} value={value}>{t(config.labels[value] ?? value)}</option>)}
            </select>
          </label>
          <label>{t("Mot à intégrer (facultatif)")}
            <input maxLength={14} placeholder={t(config.placeholder)} value={keyword} onChange={(event) => setKeyword(event.target.value)} />
          </label>
        </div>
        <button className="button primary" type="submit">{t(config.action)}</button>
      </form>
      {names.length > 0 && (
        <ul className="results">
          {names.map(({ name, tag }) => {
            const result = tag ? `[${tag}] ${name}` : name
            return (
              <li key={name}>
                <strong>{result}</strong>
                <button className="button" type="button" onClick={() => void copy(result)} aria-label={t("Copier {name}", { name: result })}>{t("Copier")}</button>
              </li>
            )
          })}
        </ul>
      )}
      <p role="status">{feedback}</p>
    </section>
  )
}
