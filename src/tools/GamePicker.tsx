'use client'

import { useEffect, useState } from 'react'

const storageKey = 'gametoollab.next-game-list'

function parseGames(text: string) {
  const entries = new Map<string, string>()
  for (const line of text.split(/\r?\n/)) {
    const title = line.trim()
    const key = title.normalize('NFC').toLocaleLowerCase('fr')
    if (title && !entries.has(key)) entries.set(key, title)
  }
  return entries
}

export function GamePicker() {
  const [draft, setDraft] = useState('')
  const [loaded, setLoaded] = useState(false)
  const [current, setCurrent] = useState<string>()
  const [drawn, setDrawn] = useState<string[]>([])

  useEffect(() => {
    try {
      setDraft(localStorage.getItem(storageKey) ?? '')
    } catch {
      // The chooser also works when storage is disabled.
    }
    setLoaded(true)
  }, [])

  useEffect(() => {
    if (!loaded) return
    try {
      localStorage.setItem(storageKey, draft)
    } catch {
      // Keep using the current list in memory.
    }
  }, [draft, loaded])

  const games = parseGames(draft)
  const remaining = Array.from(games.keys()).filter((key) => !drawn.includes(key))
  const selected = current ? games.get(current) : undefined

  function draw() {
    if (games.size === 0) return
    const newRound = remaining.length === 0
    const all = Array.from(games.keys())
    const candidates = newRound
      ? (all.length > 1 ? all.filter((key) => key !== current) : all)
      : remaining
    const chosen = candidates[Math.floor(Math.random() * candidates.length)]
    setCurrent(chosen)
    setDrawn(newRound ? [chosen] : [...drawn, chosen])
  }

  return (
    <section className="panel" aria-label="Tirage d’un jeu">
      <label>Tes jeux, un titre par ligne
        <textarea
          rows={7} maxLength={5000}
          placeholder={'Ex. Celeste\nHades\nStardew Valley'}
          value={draft} onChange={(event) => {
            const nextDraft = event.target.value
            const nextGames = parseGames(nextDraft)
            setDrawn((items) => items.filter((key) => nextGames.has(key)))
            if (current && !nextGames.has(current)) setCurrent(undefined)
            setDraft(nextDraft)
          }}
        />
      </label>
      <p>{games.size} {games.size === 1 ? 'jeu dans la liste' : 'jeux dans la liste'}</p>
      <div className="picker-actions">
        <button type="button" className="button primary" disabled={!games.size} onClick={draw}>
          {selected ? 'Tirer un autre jeu' : 'Tirer un jeu'}
        </button>
        {drawn.length > 0 && (
          <button type="button" className="button" onClick={() => { setDrawn([]); setCurrent(undefined) }}>
            Réinitialiser le tirage
          </button>
        )}
      </div>
      <div role="status" className={selected ? 'estimate picker-result' : undefined}>
        {selected && <><div>Ton prochain jeu</div><strong>{selected}</strong></>}
      </div>
      <p>Les doublons sont ignorés. Chaque jeu sort une fois par tour. Ta liste reste dans ce navigateur.</p>
    </section>
  )
}
