'use client'

import { useLanguage } from './LanguageProvider'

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
  const { t } = useLanguage()
  const [tone, setTone] = useState<Tone>('chill')
  const [game, setGame] = useState('')
  const [role, setRole] = useState('')
  const [emoji, setEmoji] = useState(true)
  const [variant, setVariant] = useState(0)
  const [bio, setBio] = useState('')
  const [feedback, setFeedback] = useState('')

  return (
    <section className="panel" aria-label={t("Création d’une bio Discord")}>
      <form onSubmit={(event) => {
        event.preventDefault()
        const text = t(lines[tone][variant % lines[tone].length])
        setBio([
          emoji ? `${emojis[tone]} ${text}` : text,
          game.trim() && t('En jeu : {game}', { game: game.trim() }),
          role.trim() && t('Rôle : {role}', { role: role.trim() }),
        ].filter(Boolean).join('\n'))
        setVariant((current) => current + 1)
        setFeedback(t("Bio générée. Tu peux modifier le texte."))
      }}>
        <div className="fields">
          <label>{t("Ambiance")}
            <select value={tone} onChange={(event) => setTone(event.target.value as Tone)}>
              <option value="chill">{t("Détente")}</option><option value="ranked">{t("Compétitif")}</option><option value="fun">{t("Humour")}</option>
            </select>
          </label>
          <label>{t("Jeu du moment (facultatif)")}
            <input maxLength={50} value={game} onChange={(event) => setGame(event.target.value)} placeholder={t("Ex. Minecraft")} />
          </label>
          <label>{t("Ton rôle (facultatif)")}
            <input maxLength={42} value={role} onChange={(event) => setRole(event.target.value)} placeholder={t("Ex. Support")} />
          </label>
          <label className="check-label">
            <input type="checkbox" checked={emoji} onChange={(event) => setEmoji(event.target.checked)} />
            {t("Ajouter un emoji")}
          </label>
        </div>
        <button className="button primary" type="submit">{t("Générer une bio Discord")}</button>
      </form>
      <div className="tool-result">
        <label>{t("Ta bio à personnaliser")}
          <textarea rows={4} maxLength={limit} value={bio} onChange={(event) => {
            setBio(event.target.value)
            setFeedback('')
          }} />
        </label>
        <p>{t('{count} / {limit} caractères', { count: bio.length, limit })}</p>
        <button type="button" className="button" disabled={!bio.trim()} onClick={async () => {
          try {
            await navigator.clipboard.writeText(bio)
            setFeedback(t("Bio copiée."))
          } catch {
            setFeedback(t("Sélectionne le texte pour le copier manuellement."))
          }
        }}>{t("Copier la bio")}</button>
      </div>
      <p role="status">{feedback}</p>
    </section>
  )
}
