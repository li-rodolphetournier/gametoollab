'use client'

import { nameStyles } from './name-vocabulary'
import { useLanguage } from './LanguageProvider'

import { useState } from 'react'

type WordSet = { prefixes: string[]; suffixes: string[] }
const batchSizes = [6, 12, 24] as const

function clanTag(prefix: string, suffix: string) {
  return [prefix, suffix]
    .map((word) => word.normalize('NFD').replace(/[^a-z0-9]/gi, '').slice(0, 2))
    .join('')
    .toUpperCase()
}

function suggestions(words: WordSet, keyword: string, kind: GeneratorKind, count: number) {
  const clean = keyword.normalize('NFC').trim()
    .replace(kind === 'username' ? /[^\p{L}\p{N}]/gu : /[^\p{L}\p{N} .’'-]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
  const seen = new Set<string>()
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
  return candidates.filter(({ name }) => {
    const key = name.toLowerCase()
    if (seen.has(key)) return false
    seen.add(key)
    return true
  }).slice(0, count)
}

type GeneratorKind = 'username' | 'character' | 'clan'

const configs = {
  username: {
    title: 'Générateur de pseudos',
    action: 'Générer des pseudos',
    placeholder: 'Ex. dragon',
  },
  character: {
    title: 'Générateur de noms de personnages',
    action: 'Générer des noms de personnages',
    placeholder: 'Ex. Aélis',
  },
  clan: {
    title: 'Générateur de noms de clans',
    action: 'Générer des noms de clans',
    placeholder: 'Ex. Nova',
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
  const styles: Record<string, WordSet> = nameStyles[kind]
  const [style, setStyle] = useState(Object.keys(styles)[0])
  const [count, setCount] = useState<number>(12)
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
        const words = styles[style]
        const generated = suggestions({
          prefixes: words.prefixes.map((prefix) => t(prefix)),
          suffixes: words.suffixes.map((suffix) => t(suffix)),
        }, keyword, kind, count)
        setNames(generated)
        setFeedback(t('{count} suggestions générées.', { count: generated.length }))
      }}>
        <div className="fields">
          <label>{t('Style')}
            <select value={style} onChange={(event) => setStyle(event.target.value)}>
              {Object.keys(styles).map((value) => <option key={value} value={value}>{t(value)}</option>)}
            </select>
          </label>
          <label>{t("Mot à intégrer (facultatif)")}
            <input maxLength={24} placeholder={t(config.placeholder)} value={keyword} onChange={(event) => setKeyword(event.target.value)} />
          </label>
          <label>{t('Nombre de suggestions')}
            <select value={count} onChange={(event) => setCount(Number(event.target.value))}>
              {batchSizes.map((size) => <option key={size} value={size}>{size}</option>)}
            </select>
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
