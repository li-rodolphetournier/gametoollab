'use client'

import { useState } from 'react'

const styles = {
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

type Style = keyof typeof styles

function suggestions(style: Style, keyword: string) {
  const { prefixes, suffixes } = styles[style]
  const clean = keyword.trim().replace(/[^\p{L}\p{N}]/gu, '')
  const candidates = (clean ? [clean] : prefixes).flatMap((prefix) =>
    suffixes.map((suffix) => prefix + suffix),
  )

  for (let index = candidates.length - 1; index > 0; index--) {
    const random = Math.floor(Math.random() * (index + 1))
    const current = candidates[index]
    candidates[index] = candidates[random]
    candidates[random] = current
  }

  return candidates.slice(0, 6)
}

export function NameGenerator() {
  const [style, setStyle] = useState<Style>('fantasy')
  const [keyword, setKeyword] = useState('')
  const [names, setNames] = useState<string[]>([])
  const [feedback, setFeedback] = useState('')

  async function copy(name: string) {
    try {
      await navigator.clipboard.writeText(name)
      setFeedback(`${name} copié.`)
    } catch {
      setFeedback('Copie automatique indisponible. Sélectionne le pseudo pour le copier.')
    }
  }

  return (
    <section className="panel" aria-label="Générateur de pseudos">
      <form onSubmit={(event) => {
        event.preventDefault()
        setNames(suggestions(style, keyword))
        setFeedback('Six nouvelles suggestions.')
      }}>
        <div className="fields">
          <label>Style
            <select value={style} onChange={(event) => setStyle(event.target.value as Style)}>
              <option value="fantasy">Fantasy</option>
              <option value="arcade">Arcade</option>
              <option value="competitive">Compétitif</option>
            </select>
          </label>
          <label>Mot à intégrer (facultatif)
            <input maxLength={14} placeholder="Ex. dragon" value={keyword} onChange={(event) => setKeyword(event.target.value)} />
          </label>
        </div>
        <button className="button primary" type="submit">Générer des pseudos</button>
      </form>
      {names.length > 0 && (
        <ul className="results">
          {names.map((name) => (
            <li key={name}><strong>{name}</strong><button className="button" type="button" onClick={() => void copy(name)} aria-label={`Copier ${name}`}>Copier</button></li>
          ))}
        </ul>
      )}
      <p role="status">{feedback}</p>
    </section>
  )
}
