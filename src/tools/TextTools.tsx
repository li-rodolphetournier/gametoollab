'use client'

import { useState } from 'react'
import { useLanguage } from './LanguageProvider'
import { caseModes, convertCase, fantasyLanguages, fantasyText, ipsumStyleGroups, loremIpsum, paragraphCounts, type CaseMode, type FantasyLanguage, type IpsumStyle } from './text-content'

function TextResult({ value }: { value: string }) {
  const { t } = useLanguage()
  const [feedback, setFeedback] = useState<{ value: string; message: string }>()

  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setFeedback({ value, message: t('Texte copié.') })
    } catch {
      setFeedback({ value, message: t('Copie automatique indisponible. Sélectionne le texte pour le copier.') })
    }
  }

  return (
    <div className="text-result">
      <label>{t('Texte obtenu')}
        <textarea readOnly value={value} rows={8} spellCheck={false} />
      </label>
      <button type="button" className="button" disabled={!value} onClick={() => void copy()}>{t('Copier le texte')}</button>
      <p role="status">{feedback?.value === value ? feedback.message : ''}</p>
    </div>
  )
}

export function TextCaseConverter() {
  const { language, t } = useLanguage()
  const [text, setText] = useState('')
  const [mode, setMode] = useState<CaseMode>('MAJUSCULES')

  return (
    <section className="panel" aria-label={t('Convertisseur de casse')}>
      <div className="text-input">
        <label>{t('Ton texte')}
          <textarea maxLength={50000} rows={8} value={text} onChange={(event) => setText(event.target.value)} />
        </label>
        <label>{t('Transformation')}
          <select value={mode} onChange={(event) => setMode(event.target.value as CaseMode)}>
            {caseModes.map((item) => <option key={item} value={item}>{t(item)}</option>)}
          </select>
        </label>
      </div>
      <TextResult value={convertCase(text, mode, language)} />
    </section>
  )
}

export function LoremIpsumGenerator() {
  return <ParagraphGenerator />
}

export function FantasyTextGenerator() {
  return <ParagraphGenerator fictional />
}

function ParagraphGenerator({ fictional = false }: { fictional?: boolean }) {
  const { language: locale, t } = useLanguage()
  const [count, setCount] = useState(3)
  const [style, setStyle] = useState<IpsumStyle>('classic')
  const [language, setLanguage] = useState<FantasyLanguage>('Elfique imaginaire')
  const [result, setResult] = useState('')

  return (
    <section className="panel" aria-label={t(fictional ? 'Générateur de textes imaginaires' : 'Générateur de lorem ipsum')}>
      <form onSubmit={(event) => {
        event.preventDefault()
        setResult(fictional ? fantasyText(count, language) : loremIpsum(count, style, locale, result))
      }}>
        <div className="fields">
          {fictional ? (
            <label>{t('Langue imaginaire')}
              <select value={language} onChange={(event) => setLanguage(event.target.value as FantasyLanguage)}>
                {Object.keys(fantasyLanguages).map((item) => <option key={item} value={item}>{t(item)}</option>)}
              </select>
            </label>
          ) : (
            <label>{t('Style de texte')}
              <select value={style} onChange={(event) => setStyle(event.target.value as IpsumStyle)}>
                {ipsumStyleGroups.map(({ label, styles }) => (
                  <optgroup key={label} label={t(label)}>
                    {styles.map(([id, name]) => <option key={id} value={id}>{t(name)}</option>)}
                  </optgroup>
                ))}
              </select>
            </label>
          )}
          <label>{t('Nombre de paragraphes')}
            <select value={count} onChange={(event) => setCount(Number(event.target.value))}>
              {paragraphCounts.map((size) => <option key={size} value={size}>{size}</option>)}
            </select>
          </label>
        </div>
        <button type="submit" className="button primary">{t(fictional ? 'Générer le texte' : 'Générer le lorem ipsum')}</button>
      </form>
      {fictional && <p>{t('Les mots et phrases sont inventés pour tes univers de fiction.')}</p>}
      <TextResult value={result} />
    </section>
  )
}
