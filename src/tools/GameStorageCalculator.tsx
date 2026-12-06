'use client'

import { useLanguage } from './LanguageProvider'

import { useRef, useState } from 'react'

type Game = { id: number; name: string; size: string }
const maxGames = 30

export function GameStorageCalculator() {
  const { language, t } = useLanguage()
  const format = new Intl.NumberFormat(language, { maximumFractionDigits: 2 })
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
    <section className="panel" aria-label={t("Planification du stockage")}>
      <div className="fields">
        <label>{t("Espace libre actuel (Go)")}
          <input type="number" min="0" step="any" value={available} onChange={(event) => setAvailable(event.target.value)} />
        </label>
        <label>{t("Réserve souhaitée (Go)")}
          <input type="number" min="0" step="any" value={reserve} onChange={(event) => setReserve(event.target.value)} />
        </label>
      </div>
      <ul className="storage-games">
        {games.map((game, index) => (
          <li key={game.id}>
            <label>{t('Jeu {index} (nom facultatif)', { index: index + 1 })}
              <input maxLength={70} value={game.name} onChange={(event) => updateGame(game.id, { name: event.target.value })} />
            </label>
            <label>{t("Taille installée (Go)")}
              <input type="number" min="0" step="any" value={game.size} onChange={(event) => updateGame(game.id, { size: event.target.value })} />
            </label>
            <button type="button" className="button" aria-label={t("Retirer {name}", { name: game.name || t("le jeu {index}", { index: index + 1 }) })} onClick={() =>
              setGames((current) => current.filter(({ id }) => id !== game.id))
            }>{t("Retirer")}</button>
          </li>
        ))}
      </ul>
      <button type="button" className="button" disabled={games.length >= maxGames} onClick={() => {
        const id = nextId.current++
        setGames((current) => [...current, { id, name: '', size: '' }])
      }}>{t("Ajouter un jeu")}</button>
      <div className="estimate tool-result">
        <div>{t("Bilan de stockage")}</div>
        <output aria-live="polite">
          {valid ? (left >= 0
            ? t('{free} Go libres au-delà de la réserve', { free: format.format(left) })
            : t('{missing} Go à libérer pour atteindre la réserve', { missing: format.format(-left) }))
            : t("Renseigne des tailles et un espace libre valides")}
        </output>
        {valid && <p>{t('{total} Go à installer · {after} Go après installation, avant réserve', { total: format.format(total), after: format.format(afterInstall) })}</p>}
      </div>
      <p>{t("Saisis la taille installée de chaque jeu. Un téléchargement ou une mise à jour peut demander un espace temporaire supplémentaire.")}</p>
    </section>
  )
}
