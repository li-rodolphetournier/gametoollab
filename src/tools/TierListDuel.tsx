'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { useLanguage } from './LanguageProvider'
import type { Entry } from './tier-list-storage'
import { duelPair, duelSignature, readDuelState, startDuel, voteInDuel, type DuelState } from './tier-duel-state'
import styles from './TierListDuel.module.css'

export function TierListDuel({ entries }: { entries: Entry[] }) {
  const signature = duelSignature(entries.map(({ id }) => id))
  return <DuelSession key={signature} signature={signature} entries={entries} />
}

function DuelSession({ signature, entries }: { signature: string; entries: Entry[] }) {
  const { t } = useLanguage()
  const heading = useId()
  const storageKey = 'gamertoollab:tier-duel:v1:' + signature
  const [state, setState] = useState<DuelState>()
  const [ready, setReady] = useState(false)
  const [storageFailed, setStorageFailed] = useState(false)
  const leftRef = useRef<HTMLButtonElement>(null)
  const resultRef = useRef<HTMLHeadingElement>(null)
  const moveFocus = useRef(false)

  useEffect(() => {
    try {
      setState(readDuelState(localStorage.getItem(storageKey), JSON.parse(signature)))
    } catch {
      setStorageFailed(true)
    } finally {
      setReady(true)
    }
  }, [signature, storageKey])

  const pair = state && duelPair(state)
  const completed = Boolean(state && !pair)
  useEffect(() => {
    if (!moveFocus.current) return
    moveFocus.current = false
    if (completed) resultRef.current?.focus()
    else leftRef.current?.focus()
  }, [completed, state])

  function update(next: DuelState) {
    setState(next)
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
    } catch {
      setStorageFailed(true)
    }
  }

  function begin() {
    if (entries.length < 2) return
    if (state && !window.confirm(t('Recommencer ce duel et effacer ses choix ?'))) return
    moveFocus.current = true
    update(startDuel(entries.map(({ id }) => id)))
  }

  const cards = new Map(entries.map((entry) => [entry.id, entry]))
  const displayName = (card: Entry) => {
    const duplicates = entries.filter(({ label }) => label === card.label)
    if (duplicates.length < 2) return card.label
    const index = duplicates.findIndex(({ id }) => id === card.id) + 1
    return `${card.label} (#${index})`
  }
  const left = pair && cards.get(pair.left)
  const right = pair && cards.get(pair.right)
  function select(id: string) {
    if (!state || !pair) return
    const next = voteInDuel(state, id)
    if (!next.pending.length) moveFocus.current = true
    update(next)
  }

  return (
    <section className={styles.duel} aria-labelledby={heading}>
      <h2 id={heading}>{t('Duel 1 contre 1')}</h2>
      <p>{t('Choisis ta carte préférée à chaque duel. Le résultat ne modifie pas les rangs de ta tier list.')}</p>
      {entries.length < 2 ? <p>{t('Ajoute au moins deux cartes pour lancer un duel.')}</p> : <>
        <button type="button" className="button" disabled={!ready} onClick={begin}>
          {state ? t('Recommencer le duel') : t('Lancer le duel')}
        </button>
        {state && storageFailed && <p role="status">{t('La reprise après fermeture est indisponible dans ce navigateur.')}</p>}
      </>}
      {state && left && right && (
        <>
          <p role="status" aria-atomic="true">
            {t('Comparaison {n} : {left} ou {right} ?', { n: state.votes + 1, left: displayName(left), right: displayName(right) })}
          </p>
          <div className={styles.choices}>
            {[left, right].map((card, index) => (
              <button key={index} ref={index === 0 ? leftRef : undefined} type="button" className={`button ${styles.card}`}
                onClick={() => select(card.id)} aria-label={t('Choix {n} : {name}', { n: index + 1, name: displayName(card) })}>
                {card.image && <img src={card.image} width={120} height={72} alt="" />}
                <span>{displayName(card)}</span>
              </button>
            ))}
          </div>
        </>
      )}
      {state && completed && (
        <>
          <h3 ref={resultRef} tabIndex={-1}>{t('Classement du duel')}</h3>
          <ol className={styles.results}>
            {state.ordered.map((id) => {
              const card = cards.get(id)
              return card ? <li key={id}>{displayName(card)}</li> : null
            })}
          </ol>
        </>
      )}
    </section>
  )
}
