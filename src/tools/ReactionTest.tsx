'use client'

import { useLanguage } from './LanguageProvider'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'

const trialCount = 5

const copy = {
  idle: 'Démarrer le test',
  waiting: 'Attends le signal vert…',
  signal: 'Maintenant !',
  early: 'Trop tôt ! Réessayer',
  paused: 'Essai interrompu. Reprendre',
  result: 'Essai suivant',
  complete: 'Refaire le test',
}

type Phase = keyof typeof copy

export function ReactionTest() {
  const { t } = useLanguage()
  const [phase, setPhase] = useState<Phase>('idle')
  const [results, setResults] = useState<number[]>([])
  const signalTime = useRef(0)

  useLayoutEffect(() => {
    if (phase === 'signal') signalTime.current = performance.now()
  }, [phase])

  useEffect(() => {
    if (phase !== 'waiting' && phase !== 'signal') return

    const timeout = phase === 'waiting'
      ? window.setTimeout(() => setPhase('signal'), 1100 + Math.random() * 2600)
      : undefined

    function cancelWhenHidden() {
      if (document.visibilityState === 'hidden') {
        window.clearTimeout(timeout)
        setPhase('paused')
      }
    }

    document.addEventListener('visibilitychange', cancelWhenHidden)
    return () => {
      window.clearTimeout(timeout)
      document.removeEventListener('visibilitychange', cancelWhenHidden)
    }
  }, [phase])

  function recordOrStart() {
    if (phase === 'waiting') {
      setPhase('early')
      return
    }

    if (phase === 'signal') {
      const elapsed = Math.max(1, Math.round(performance.now() - signalTime.current))
      setResults([...results, elapsed])
      setPhase(results.length + 1 === trialCount ? 'complete' : 'result')
      return
    }

    if (phase === 'complete') setResults([])
    setPhase('waiting')
  }

  const sorted = [...results].sort((a, b) => a - b)
  const summary = results.length === trialCount
    ? { best: sorted[0], median: sorted[Math.floor(trialCount / 2)] }
    : undefined

  return (
    <section className="panel" aria-label={t("Mesure du temps de réaction")}>
      <p>{t("Appuie sur le bouton dès qu’il devient vert. Tu peux aussi garder le focus sur le bouton et utiliser la barre d’espace.")}</p>
      <div className="reaction-count">{t('Essais réussis · {count} / {total}', { count: results.length, total: trialCount })}</div>
      <button
        type="button" className="reaction-target"
        data-phase={phase}
        onClick={recordOrStart}
        onKeyDown={(event) => {
          if (event.repeat && (event.key === 'Enter' || event.key === ' ')) event.preventDefault()
        }}
      >{t(copy[phase])}</button>
      <div role="status" className="reaction-status">
        {phase === 'waiting' && t("Attends le signal.")}
        {phase === 'signal' && t("Signal vert.")}
        {phase === 'early' && t("Faux départ. Cet essai ne compte pas.")}
        {phase === 'paused' && t("Tu as quitté l’onglet. Cet essai ne compte pas.")}
        {(phase === 'result' || phase === 'complete') && t('Dernier essai {time} ms.', { time: results.at(-1) ?? 0 })}
      </div>
      {summary && (
        <dl className="reaction-summary">
          <div><dt>{t("Meilleur temps")}</dt><dd>{summary.best} ms</dd></div>
          <div><dt>{t("Temps médian")}</dt><dd>{summary.median} ms</dd></div>
        </dl>
      )}
      <p>{t("Le résultat inclut la latence de ton appareil et de ton navigateur. Compare tes essais dans les mêmes conditions.")}</p>
    </section>
  )
}
