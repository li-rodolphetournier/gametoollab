'use client'

import { useState } from 'react'
import { useLanguage } from './LanguageProvider'
import { anagramLetters, creativeAnagrams, dictionaryAnagrams, type AnagramLanguage } from './anagrams'

export function AnagramGenerator() {
  const { language, t } = useLanguage()
  const [input, setInput] = useState('')
  const [locale, setLocale] = useState<AnagramLanguage>(language === 'fr' ? 'fr' : 'en')
  const [maxWords, setMaxWords] = useState<1 | 2>(2)
  const [result, setResult] = useState<{ words: string[]; creative: string[] } | null>(null)
  const [message, setMessage] = useState('')
  const [variant, setVariant] = useState(0)
  const count = anagramLetters(input).length

  function generate(nextVariant = variant) {
    setMessage('')
    setResult({
      words: dictionaryAnagrams(input, locale, maxWords),
      creative: creativeAnagrams(input, nextVariant),
    })
  }

  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value)
      setMessage(t('Anagramme copié.'))
    } catch {
      setMessage(t('Copie indisponible. Sélectionne le résultat pour le copier.'))
    }
  }

  return (
    <section className="panel anagram-tool" aria-label={t("Générateur d'anagrammes")}>
      <form onSubmit={(event) => { event.preventDefault(); generate() }}>
        <div className="fields">
          <label>{t('Mot ou expression')}
            <input value={input} maxLength={70} autoComplete="off" placeholder={t('Exemple : chien ou game tool')}
              onChange={(event) => { setInput(event.target.value); setResult(null); setMessage('') }} />
          </label>
          <label>{t('Langue des mots')}
            <select value={locale} onChange={(event) => { setLocale(event.target.value as AnagramLanguage); setResult(null) }}>
              <option value="fr">Français</option><option value="en">English</option>
            </select>
          </label>
          <label>{t('Longueur des expressions')}
            <select value={maxWords} onChange={(event) => { setMaxWords(Number(event.target.value) as 1 | 2); setResult(null) }}>
              <option value={1}>{t('Un mot')}</option><option value={2}>{t('Un ou deux mots')}</option>
            </select>
          </label>
        </div>
        <p>{t('Entre 2 et 18 lettres. Les espaces, accents, chiffres et signes sont ignorés.')}</p>
        <button className="button primary" type="submit" disabled={count < 2 || count > 18}>{t('Créer des anagrammes')}</button>
      </form>
      {result && <div className="anagram-results">
        <div>
          <h2>{t('Mots et expressions')} <small>({result.words.length})</small></h2>
          <p>{t('Les résultats proviennent d’un dictionnaire intégré de mots courants ; il ne couvre pas tous les mots possibles.')}</p>
          {result.words.length ? <ul>{result.words.map((word) =>
            <li key={word}><span>{word}</span><button className="button" type="button" onClick={() => void copy(word)}>{t('Copier')}</button></li>,
          )}</ul> : <p>{t('Aucun mot trouvé dans ce dictionnaire. Essaie les anagrammes créatives ci-dessous.')}</p>}
        </div>
        <div>
          <h2>{t('Anagrammes créatives')} <small>({result.creative.length})</small></h2>
          <p>{t('Des réarrangements exacts des lettres, utiles pour inventer un pseudo. Ce ne sont pas forcément des mots existants.')}</p>
          {result.creative.length ? <>
            <ul>{result.creative.map((word) =>
              <li key={word}><span>{word}</span><button className="button" type="button" onClick={() => void copy(word)}>{t('Copier')}</button></li>,
            )}</ul>
            {count > 6 && <button className="button" type="button" onClick={() => {
              const next = variant + 1
              setVariant(next)
              generate(next)
            }}>{t('Autres idées')}</button>}
          </> : <p>{t('Pas d’autre permutation pour ces lettres.')}</p>}
        </div>
      </div>}
      <p role="status" aria-live="polite">{message}</p>
    </section>
  )
}
