'use client'

import { useState } from 'react'

const limit = 190
const lines = {
  chill: ['Coop, bonnes vibes et quêtes secondaires', 'Toujours partant pour une partie chill', 'Plutôt exploration que classement'],
  ranked: ['En route vers le prochain rang', 'Objectif : progresser à chaque partie', 'Teamplay avant le tableau des scores'],
  fun: ['Encore une partie, promis', 'Pro des quêtes secondaires', 'En pause ? Probablement dans un menu'],
}
const emojis = { chill: '🎮', ranked: '🎯', fun: '👾' }
type Tone = keyof typeof lines

export function DiscordBioGenerator() {
  const [tone, setTone] = useState<Tone>('chill')
  const [game, setGame] = useState('')
  const [role, setRole] = useState('')
  const [emoji, setEmoji] = useState(true)
  const [variant, setVariant] = useState(0)
  const [bio, setBio] = useState('')
  const [feedback, setFeedback] = useState('')

  return (
    <section className="panel" aria-label="Création d’une bio Discord">
      <form onSubmit={(event) => {
        event.preventDefault()
        const text = lines[tone][variant % lines[tone].length]
        setBio([
          emoji ? `${emojis[tone]} ${text}` : text,
          game.trim() && `En jeu : ${game.trim()}`,
          role.trim() && `Rôle : ${role.trim()}`,
        ].filter(Boolean).join('\n'))
        setVariant((current) => current + 1)
        setFeedback('Bio générée. Tu peux modifier le texte.')
      }}>
        <div className="fields">
          <label>Ambiance
            <select value={tone} onChange={(event) => setTone(event.target.value as Tone)}>
              <option value="chill">Détente</option><option value="ranked">Compétitif</option><option value="fun">Humour</option>
            </select>
          </label>
          <label>Jeu du moment (facultatif)
            <input maxLength={50} value={game} onChange={(event) => setGame(event.target.value)} placeholder="Ex. Minecraft" />
          </label>
          <label>Ton rôle (facultatif)
            <input maxLength={42} value={role} onChange={(event) => setRole(event.target.value)} placeholder="Ex. Support" />
          </label>
          <label className="check-label">
            <input type="checkbox" checked={emoji} onChange={(event) => setEmoji(event.target.checked)} />
            Ajouter un emoji
          </label>
        </div>
        <button className="button primary" type="submit">Générer une bio Discord</button>
      </form>
      <div className="tool-result">
        <label>Ta bio à personnaliser
          <textarea rows={4} maxLength={limit} value={bio} onChange={(event) => {
            setBio(event.target.value)
            setFeedback('')
          }} />
        </label>
        <p>{bio.length} / {limit} caractères</p>
        <button type="button" className="button" disabled={!bio.trim()} onClick={async () => {
          try {
            await navigator.clipboard.writeText(bio)
            setFeedback('Bio copiée.')
          } catch {
            setFeedback('Sélectionne le texte pour le copier manuellement.')
          }
        }}>Copier la bio</button>
      </div>
      <p role="status">{feedback}</p>
    </section>
  )
}
