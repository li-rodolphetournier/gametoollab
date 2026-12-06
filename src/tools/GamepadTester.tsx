'use client'

import { useLanguage } from './LanguageProvider'

import { useEffect, useRef, useState } from 'react'

type Stick = { x: number; y: number }
type Reading = { left: number; right: number }
const sampleDuration = 2000
const defaultThreshold = 10

const standardButtons = [
  'Bas (A / Croix)', 'Droite (B / Cercle)', 'Gauche (X / Carré)', 'Haut (Y / Triangle)',
  'Gâchette haute gauche', 'Gâchette haute droite', 'Gâchette gauche', 'Gâchette droite',
  'Retour', 'Menu', 'Clic stick gauche', 'Clic stick droit', 'Croix haut',
  'Croix bas', 'Croix gauche', 'Croix droite', 'Accueil',
]

function sticks(axes: readonly number[]) {
  return [
    { x: axes[0] ?? 0, y: axes[1] ?? 0 },
    { x: axes[2] ?? 0, y: axes[3] ?? 0 },
  ] as const
}

function offset(stick: Stick) {
  return Math.hypot(stick.x, stick.y) * 100
}

function StickDisplay({ name, stick, threshold }: { name: string; stick: Stick; threshold: number }) {
  const { t } = useLanguage()
  return (
    <div className="stick-display">
      <h3>{name}</h3>
      <div className="stick-plot" aria-hidden="true">
        <span className="stick-zone" style={{ width: `${threshold}%`, height: `${threshold}%` }} />
        <span className="stick-dot" style={{ left: `${50 + stick.x * 46}%`, top: `${50 + stick.y * 46}%` }} />
      </div>
      <p>X {stick.x.toFixed(2)} · Y {stick.y.toFixed(2)}</p>
      <p>{t('Écart au centre {percent} %', { percent: Math.round(offset(stick)) })}</p>
    </div>
  )
}

export function GamepadTester() {
  const { t } = useLanguage()
  const [active, setActive] = useState(false)
  const [unsupported, setUnsupported] = useState(false)
  const [pads, setPads] = useState<Gamepad[]>([])
  const [selected, setSelected] = useState<number>()
  const [threshold, setThreshold] = useState(defaultThreshold)
  const [measuring, setMeasuring] = useState(false)
  const [result, setResult] = useState<{ index: number; peak: Reading }>()
  const sample = useRef<{ index: number; end: number; peak: Reading } | null>(null)

  useEffect(() => {
    if (!active) return
    const interval = window.setInterval(() => {
      let gamepads: Gamepad[]
      try {
        gamepads = Array.from(navigator.getGamepads()).filter((pad): pad is Gamepad => Boolean(pad?.connected))
      } catch {
        setUnsupported(true)
        setActive(false)
        return
      }

      setPads(gamepads)
      const current = sample.current
      if (!current) return

      const pad = gamepads.find(({ index }) => index === current.index)
      if (!pad || document.visibilityState !== 'visible') {
        sample.current = null
        setMeasuring(false)
        return
      }

      const [left, right] = sticks(pad.axes)
      current.peak.left = Math.max(current.peak.left, offset(left))
      current.peak.right = Math.max(current.peak.right, offset(right))
      if (performance.now() >= current.end) {
        setResult({ index: current.index, peak: current.peak })
        sample.current = null
        setMeasuring(false)
      }
    }, 40)
    return () => window.clearInterval(interval)
  }, [active])

  const pad = pads.find(({ index }) => index === selected) ?? pads[0]
  const standard = pad?.mapping === 'standard' && pad.axes.length >= 4
  const [left, right] = sticks(pad?.axes ?? [])
  const reading = result && result.index === pad?.index ? result.peak : undefined

  function startOrStop() {
    if (active) {
      sample.current = null
      setMeasuring(false)
      setResult(undefined)
      setPads([])
      setActive(false)
      return
    }

    if (typeof navigator.getGamepads !== 'function') {
      setUnsupported(true)
      return
    }

    setUnsupported(false)
    setActive(true)
  }

  return (
    <section className="panel" aria-label={t("Test de manette")}>
      <button className="button primary" type="button" onClick={startOrStop}>
        {active ? t("Arrêter le test") : t("Démarrer le test")}
      </button>
      {unsupported && <p role="status">{t("Le navigateur ne permet pas l’accès aux manettes sur cette page.")}</p>}
      {active && !pad && <p role="status">{t("Branche ou associe ta manette, puis appuie sur un bouton pour la détecter.")}</p>}
      {active && pad && (
        <>
          <div className="fields gamepad-controls">
            <label>{t("Manette")}
              <select value={pad.index} onChange={(event) => {
                setSelected(Number(event.target.value))
                sample.current = null
                setMeasuring(false)
                setResult(undefined)
              }}>
                {pads.map((each) => <option key={each.index} value={each.index}>{each.id}</option>)}
              </select>
            </label>
            {standard && (
              <label>{t('Seuil de dérive {threshold} %', { threshold })}
                <input type="range" min="2" max="35" value={threshold} onChange={(event) => setThreshold(Number(event.target.value))} />
              </label>
            )}
          </div>
          {standard ? (
            <>
              <div className="fields sticks">
                <StickDisplay name={t("Stick gauche")} stick={left} threshold={threshold} />
                <StickDisplay name={t("Stick droit")} stick={right} threshold={threshold} />
              </div>
              <p>{t("Relâche les deux sticks et laisse-les immobiles pendant deux secondes.")}</p>
              <button className="button" type="button" disabled={measuring} onClick={() => {
                sample.current = { index: pad.index, end: performance.now() + sampleDuration, peak: { left: 0, right: 0 } }
                setResult(undefined)
                setMeasuring(true)
              }}>{measuring ? t("Mesure en cours…") : t("Mesurer les sticks au repos")}</button>
              {reading && (
                <p role="status">
                  {t('Écart maximal au repos · Gauche {left} % · Droite {right} %.', { left: Math.round(reading.left), right: Math.round(reading.right) })}
                  {' '}{Math.max(reading.left, reading.right) > threshold ? t("Seuil dépassé.") : t("Écart dans le seuil choisi.")}
                </p>
              )}
              <p>{t("La mesure reflète les valeurs signalées au navigateur. Elle sert à repérer une dérive possible.")}</p>
            </>
          ) : (
            <>
              <h3>{t("Axes détectés")}</h3>
              <p>{t("La disposition de cette manette varie selon le pilote. Voici les axes bruts.")}</p>
              <ul className="pad-buttons">
                {pad.axes.map((axis, index) => <li key={index}>{t('Axe {index}', { index: index + 1 })} · {axis.toFixed(2)}</li>)}
              </ul>
            </>
          )}
          <h3>{t("Boutons et gâchettes")}</h3>
          <ul className="pad-buttons">
            {pad.buttons.map((button, index) => (
              <li key={index} data-pressed={button.pressed || button.value > 0.05}>
                {pad.mapping === 'standard' && standardButtons[index] ? t(standardButtons[index]) : t('Bouton {index}', { index: index + 1 })}
                {' · '}{Math.round(button.value * 100)} %
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
