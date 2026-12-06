'use client'

import { useRef, useState } from 'react'

type Game = { id: number; name: string; size: string }
const format = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 })
const maxGames = 30

export function GameStorageCalculator() {
  const [available, setAvailable] = useState('250')
  const [reserve, setReserve] = useState('20')
  const [games, setGames] = useState<Game[]>([
    { id: 1, name: '', size: '80' },
    { id: 2, name: '', size: '45' },
  ])
  const nextId = useRef(3)

  const total = games.reduce((sum, game) => sum + Number(game.size), 0)
  const afterInstall = Number(available) - total
  const left = afterInstall - Number(reserve)
  const valid = available !== '' && reserve !== '' && Number.isFinite(left)
    && Number(available) >= 0 && Number(reserve) >= 0
    && games.every(({ size }) => size !== '' && Number(size) >= 0)

  function updateGame(id: number, patch: Partial<Pick<Game, 'name' | 'size'>>) {
    setGames((current) => current.map((game) => game.id === id ? { ...game, ...patch } : game))
  }

  return (
    <section className="panel" aria-label="Planification du stockage">
      <div className="fields">
        <label>Espace libre actuel (Go)
          <input type="number" min="0" step="any" value={available} onChange={(event) => setAvailable(event.target.value)} />
        </label>
        <label>Réserve souhaitée (Go)
          <input type="number" min="0" step="any" value={reserve} onChange={(event) => setReserve(event.target.value)} />
        </label>
      </div>
      <ul className="storage-games">
        {games.map((game, index) => (
          <li key={game.id}>
            <label>Jeu {index + 1} (nom facultatif)
              <input maxLength={70} value={game.name} onChange={(event) => updateGame(game.id, { name: event.target.value })} />
            </label>
            <label>Taille installée (Go)
              <input type="number" min="0" step="any" value={game.size} onChange={(event) => updateGame(game.id, { size: event.target.value })} />
            </label>
            <button type="button" className="button" aria-label={`Retirer ${game.name || `le jeu ${index + 1}`}`} onClick={() =>
              setGames((current) => current.filter(({ id }) => id !== game.id))
            }>Retirer</button>
          </li>
        ))}
      </ul>
      <button type="button" className="button" disabled={games.length >= maxGames} onClick={() => {
        const id = nextId.current++
        setGames((current) => [...current, { id, name: '', size: '' }])
      }}>Ajouter un jeu</button>
      <div className="estimate tool-result">
        <div>Bilan de stockage</div>
        <output aria-live="polite">
          {valid ? (left >= 0
            ? `${format.format(left)} Go libres au-delà de la réserve`
            : `${format.format(-left)} Go à libérer pour atteindre la réserve`)
            : 'Renseigne des tailles et un espace libre valides'}
        </output>
        {valid && <p>{format.format(total)} Go à installer · {format.format(afterInstall)} Go après installation, avant réserve</p>}
      </div>
      <p>Saisis la taille installée de chaque jeu. Un téléchargement ou une mise à jour peut demander un espace temporaire supplémentaire.</p>
    </section>
  )
}
