'use client'

import { useState } from 'react'
import { useLanguage } from './LanguageProvider'
import {
  analyzeResults, csvText, hostName, mostCommon, opportunityScore, parseBacklinks, parseKeywords,
  parseSerp, seoMarkets, targetHost, webUrl,
  type Backlink, type KeywordMetrics, type SeoMarket, type SerpResult,
} from './seo-analysis'

type Mode = 'keywords' | 'backlinks' | 'audit'
type SerpData = { results: SerpResult[]; ranks?: Record<string, number> }

function exportCsv(name: string, rows: Array<Array<string | number>>) {
  const blob = new Blob([csvText(rows)], { type: 'text/csv;charset=utf-8' })
  const href = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.download = name
  link.href = href
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(href), 30_000)
}

async function research<T>(query: Record<string, unknown>): Promise<T> {
  const response = await fetch('/api/seo-analysis', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(query),
  })
  if (!response.ok) throw new Error('Request failed')
  return response.json()
}

function useDataRequest() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function run<T>(request: Record<string, unknown>, receive: (result: T) => void) {
    setBusy(true)
    setError('')
    try {
      receive(await research<T>(request))
    } catch {
      setError('La recherche a échoué. Vérifie la configuration et le crédit DataForSEO.')
    } finally {
      setBusy(false)
    }
  }
  return { busy, error, setError, run }
}

function SafeLink({ url, children }: { url: string; children: string }) {
  const normalized = webUrl(url)
  return normalized
    ? <a href={normalized.href} target="_blank" rel="noopener noreferrer">{children}</a>
    : <span>{children}</span>
}

function KeywordResearch({ live }: { live: boolean }) {
  const { language, t } = useLanguage()
  const [keyword, setKeyword] = useState('')
  const [domain, setDomain] = useState('')
  const [market, setMarket] = useState<SeoMarket>(language === 'fr' ? 'fr' : 'us')
  const [imported, setImported] = useState('')
  const [organic, setOrganic] = useState('')
  const [rows, setRows] = useState<KeywordMetrics[]>([])
  const [analyses, setAnalyses] = useState(new Map<string, SerpData>())
  const [filter, setFilter] = useState<'all' | 'done' | 'pending'>('all')
  const { busy, error, setError, run } = useDataRequest()
  const [sort, setSort] = useState<'input' | 'volume' | 'difficulty' | 'opportunity'>('input')

  const query = keyword.trim()
  const host = targetHost(domain)
  const selectedMarket = seoMarkets[market]
  const google = new URLSearchParams({ q: query, gl: selectedMarket.google, hl: selectedMarket.language })
  const selected = analyses.get(query)
  const results = analyzeResults(query, selected?.results ?? [], host)
  const hints = (phrase: string) => analyzeResults(phrase, analyses.get(phrase)?.results ?? [], host)
  const visible = rows.filter((row) => filter === 'all' || analyses.has(row.keyword) === (filter === 'done'))
  if (sort === 'volume') visible.sort((a, b) => (b.volume ?? -1) - (a.volume ?? -1))
  if (sort === 'difficulty') visible.sort((a, b) => (a.difficulty ?? Infinity) - (b.difficulty ?? Infinity))
  if (sort === 'opportunity') visible.sort((a, b) => (opportunityScore(hints(b.keyword)) ?? -1) - (opportunityScore(hints(a.keyword)) ?? -1))
  const format = new Intl.NumberFormat(language)
  const formatCpc = new Intl.NumberFormat(language, { style: 'currency', currency: 'USD' })

  function saveSerp(phrase: string, next: SerpResult[]) {
    setAnalyses((current) => new Map(current).set(phrase, { results: next }))
    if (next.length === 0) setError('Aucun résultat organique trouvé.')
  }

  function analyze(phrase: string) {
    setKeyword(phrase)
    void run<{ results: SerpResult[] }>({ kind: 'serp', keyword: phrase, market }, ({ results: next }) => saveSerp(phrase, next))
  }

  function enrichRanks() {
    if (!selected || !results.length) return
    const hosts = [...new Set(results.map((row) => row.host))].filter((value) => targetHost(value))
    if (hosts.length === 0) return
    void run<{ results: Array<{ host: string; rank: number }> }>({ kind: 'ranks', hosts }, ({ results: data }) => {
      const ranks = Object.fromEntries(data.map((row) => [row.host, row.rank]))
      setAnalyses((current) => new Map(current).set(query, { ...selected, ranks }))
    })
  }

  function copyMetrics() {
    exportCsv('gamertoollab-mots-cles.csv', [
      [t('Mot-clé'), t('Volume'), t('CPC'), t('Difficulté'), t('Score d’opportunité')],
      ...visible.map((row) => [
        row.keyword, row.volume ?? '', row.cpc ?? '', row.difficulty ?? '', opportunityScore(hints(row.keyword)) ?? '',
      ]),
    ])
  }

  return (
    <div className="seo-stack">
      <section className="panel" aria-label={t('Recherche de mots-clés')}>
        <div className="fields">
          <label>{t('Mot-clé')}
            <input maxLength={180} value={keyword} onChange={(event) => setKeyword(event.target.value)} />
          </label>
          <label>{t('Pays et langue Google')}
            <select value={market} disabled={busy} onChange={(event) => {
              setMarket(event.target.value as SeoMarket)
              setRows([])
              setAnalyses(new Map())
              setError('')
            }}>
              {Object.entries(seoMarkets).map(([code, value]) => <option value={code} key={code}>{t(value.label)}</option>)}
            </select>
          </label>
          <label>{t('Ton domaine (facultatif)')}
            <input maxLength={253} placeholder="game.fr" value={domain} onChange={(event) => setDomain(event.target.value)} />
          </label>
        </div>
        <div className="seo-actions">
          {query && <SafeLink url={`https://www.google.com/search?${google}`}>{t('Ouvrir Google')}</SafeLink>}
          {live && <>
            <button type="button" className="button primary" disabled={!query || busy} onClick={() =>
              void run<{ results: KeywordMetrics[] }>({ kind: 'suggestions', keyword: query, market }, ({ results: data }) => {
                setRows(data)
                setFilter('all')
                if (data.length === 0) setError('Aucun mot-clé trouvé.')
              })
            }>{t('Chercher des mots-clés')}</button>
            <button type="button" className="button" disabled={!query || busy} onClick={() => analyze(query)}>{t('Analyser Google')}</button>
          </>}
        </div>

        <details className="seo-import" open={!live || undefined}>
          <summary>{t('Importer manuellement')}</summary>
          <label>{t('Mots-clés à importer')}
            <textarea rows={3} maxLength={26000} value={imported} onChange={(event) => setImported(event.target.value)}
              placeholder={t('Mot-clé | volume | CPC en USD | difficulté')} />
          </label>
          <button type="button" className="button" onClick={() => {
            const next = parseKeywords(imported)
            setRows(next)
            setFilter('all')
            setError(next.length ? '' : 'Aucun mot-clé trouvé.')
          }}>{t('Importer les mots-clés')}</button>
          <label>{t('Résultats organiques dans leur ordre Google')}
            <textarea rows={3} maxLength={26000} value={organic} onChange={(event) => setOrganic(event.target.value)}
              placeholder={t('Titre | URL | extrait facultatif')} />
          </label>
          <button type="button" className="button" disabled={!query} onClick={() => {
            setError('')
            saveSerp(query, parseSerp(organic))
          }}>{t('Analyser les résultats importés')}</button>
        </details>
        {busy && <p role="status">{t('Recherche en cours…')}</p>}
        {error && <p role="alert">{t(error)}</p>}
      </section>

      {rows.length > 0 && (
        <section className="panel" aria-label={t('Tableau des mots-clés')}>
          <div className="seo-actions">
            <label>{t('Filtrer les mots-clés')}
              <select value={filter} onChange={(event) => setFilter(event.target.value as typeof filter)}>
                <option value="all">{t('Tous')}</option><option value="done">{t('Analysés')}</option><option value="pending">{t('À analyser')}</option>
              </select>
            </label>
            <label>{t('Trier par')}
              <select value={sort} onChange={(event) => setSort(event.target.value as typeof sort)}>
                <option value="input">{t('Ordre initial')}</option><option value="volume">{t('Volume')}</option>
                <option value="difficulty">{t('Difficulté croissante')}</option><option value="opportunity">{t('Score d’opportunité')}</option>
              </select>
            </label>
            <button className="button" type="button" disabled={!visible.length} onClick={copyMetrics}>{t('Exporter CSV')}</button>
          </div>
          <div className="seo-table-wrap">
            <table className="seo-table">
              <thead><tr>{['Mot-clé', 'Volume', 'CPC', 'Difficulté', 'Signaux SERP', 'Rangs domaines', 'Rang domaine min.', 'Score d’opportunité'].map((label) => <th key={label} scope="col">{t(label)}</th>)}</tr></thead>
              <tbody>{visible.map((row, index) => {
                const report = hints(row.keyword)
                const ranks = analyses.get(row.keyword)?.ranks
                const values = report.flatMap(({ host: ref }) => ranks?.[ref] == null ? [] : [ranks[ref]])
                return (
                  <tr key={`${row.keyword}-${index}`} data-selected={row.keyword === query}>
                    <th scope="row">
                      <button type="button" className="seo-text-button" onClick={() => setKeyword(row.keyword)}>{row.keyword}</button>
                      {live && !analyses.has(row.keyword) && (
                        <button className="button" type="button" disabled={busy} onClick={() => analyze(row.keyword)}>{t('Analyser')}</button>
                      )}
                    </th>
                    <td>{row.volume == null ? '—' : format.format(row.volume)}</td>
                    <td>{row.cpc == null ? '—' : formatCpc.format(row.cpc)}</td>
                    <td>{row.difficulty ?? '—'}</td>
                    <td>{report.length ? t('{count} résultat(s) à examiner', { count: report.filter((item) => item.discussion || item.incompleteTitle).length }) : '—'}</td>
                    <td><div className="seo-ranks">{report.map((item, position) => (
                      <span key={position} title={`#${item.rank} · ${item.host}`}>{ranks?.[item.host] ?? '—'}</span>
                    ))}</div></td>
                    <td>{values.length ? Math.min(...values) : '—'}</td>
                    <td>{opportunityScore(report) ?? '—'}</td>
                  </tr>
                )
              })}</tbody>
            </table>
          </div>
          <p>{t('Volume mensuel estimé, CPC en USD et difficulté sur 100 selon le fournisseur ou l’import. Le rang de domaine DataForSEO va de 0 à 1 000.')}</p>
        </section>
      )}

      {results.length > 0 && (
        <section className="panel" aria-label={t('Détails des résultats Google')}>
          <h2>{query}</h2>
          <div className="seo-actions">
            {live && !selected?.ranks && (
              <button type="button" className="button" disabled={busy} onClick={enrichRanks}>{t('Récupérer les rangs de domaines')}</button>
            )}
            <button type="button" className="button" onClick={() => exportCsv('gamertoollab-serp.csv', [
              [t('Position'), t('Domaine'), t('Titre'), 'URL', t('Mots retrouvés dans le titre'), t('Discussion')],
              ...results.map((row) => [row.rank, row.host, row.title, row.url, `${row.matched}/${row.terms}`, row.discussion ? t('Oui') : t('Non')]),
            ])}>{t('Exporter la SERP')}</button>
          </div>
          <p>{t('Score d’opportunité : deux points par titre qui reprend moins de 60 % des mots utiles, un point par discussion. Le total est ramené sur 100, avec au moins trois résultats.')}</p>
          <ul className="seo-result-list">
            {results.map((row) => (
              <li key={`${row.rank}-${row.url}`}>
                <span className="seo-position">#{row.rank}</span>
                <div>
                  <span className="seo-domain">{row.host}</span>
                  <SafeLink url={row.url}>{row.title}</SafeLink>
                  {row.snippet && <p>{row.snippet}</p>}
                  <div className="seo-tags">
                    {row.incompleteTitle && <span>{t('Titre partiellement aligné')} · {row.matched}/{row.terms}</span>}
                    {row.discussion && <span>{t('Discussion ou forum')}</span>}
                    {row.ownResult && <span>{t('Ton site')}</span>}
                    {selected?.ranks?.[row.host] != null && <span>{t('Rang domaine')} · {selected.ranks[row.host]}</span>}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

function BacklinkResearch({ live }: { live: boolean }) {
  const { language, t } = useLanguage()
  const [domain, setDomain] = useState('')
  const [status, setStatus] = useState<'live' | 'lost'>('live')
  const [imported, setImported] = useState('')
  const [rows, setRows] = useState<Backlink[]>([])
  const [total, setTotal] = useState<number | null>(null)
  const [scope, setScope] = useState('')
  const { busy, error, setError, run } = useDataRequest()
  const host = targetHost(domain)
  const format = new Intl.NumberFormat(language)
  const referring = rows.map((row) => {
    const url = webUrl(row.source)
    return url ? hostName(url) : ''
  }).filter(Boolean)
  const summaries = [
    { label: 'Domaines référents fréquents', data: mostCommon(referring) },
    { label: 'Ancres les plus répétées', data: mostCommon(rows.map((row) => row.anchor.toLowerCase())) },
    { label: 'Pages les plus liées', data: mostCommon(rows.map((row) => row.target)) },
  ]

  function loadImported() {
    const valid = parseBacklinks(imported).filter((row) => {
      if (!host) return true
      const url = webUrl(row.target)
      const target = url ? hostName(url) : ''
      return target === host || target.endsWith(`.${host}`)
    })
    setRows(valid)
    setTotal(null)
    setScope(host)
    setError(valid.length ? '' : 'Aucun backlink valide trouvé.')
  }

  return (
    <div className="seo-stack">
      <section className="panel" aria-label={t('Vérificateur de backlinks')}>
        <div className="fields">
          <label>{t('Domaine à examiner')}
            <input maxLength={253} placeholder="game.fr" value={domain} onChange={(event) => setDomain(event.target.value)} />
          </label>
          {live && <label>{t('Statut recherché')}
            <select value={status} onChange={(event) => setStatus(event.target.value as typeof status)}>
              <option value="live">{t('Liens actifs')}</option><option value="lost">{t('Liens perdus')}</option>
            </select>
          </label>}
        </div>
        {domain.trim() && !host && <p>{t('Saisis un domaine sans chemin, par exemple game.fr.')}</p>}
        {live && <button className="button primary" type="button" disabled={!host || busy} onClick={() => {
          void run<{ results: Backlink[]; total: number | null }>({ kind: 'backlinks', target: host, status },
            ({ results, total: providerTotal }) => {
              setRows(results)
              setTotal(providerTotal)
              setScope(host)
              if (!results.length) setError('Aucun backlink valide trouvé.')
            })
        }}>{t('Rechercher les backlinks')}</button>}
        <label className="tool-result">{t('Backlinks à importer')}
          <textarea rows={4} maxLength={52000} value={imported} onChange={(event) => setImported(event.target.value)}
            placeholder={t('URL source | URL cible | ancre | follow / nofollow | live / lost')} />
        </label>
        <div className="seo-actions">
          <button className="button" type="button" disabled={!imported.trim() || Boolean(domain.trim() && !host)} onClick={loadImported}>{t('Analyser les backlinks importés')}</button>
        </div>
        {busy && <p role="status">{t('Recherche en cours…')}</p>}
        {error && <p role="alert">{t(error)}</p>}
      </section>

      {rows.length > 0 && (
        <section className="panel" aria-label={t('Profil de backlinks')}>
          {scope && <h2>{scope}</h2>}
          <div className="seo-summary">
            <div><strong>{rows.length}</strong>{t('Liens dans l’échantillon')}</div>
            <div><strong>{new Set(referring).size}</strong>{t('Sites référents dans l’échantillon')}</div>
            <div><strong>{rows.filter((row) => row.status === 'lost').length}</strong>{t('Liens signalés perdus')}</div>
            {total !== null && <div><strong>{format.format(total)}</strong>{t('Total fournisseur pour ce statut')}</div>}
          </div>
          <div className="seo-summary">
            {summaries.map(({ label, data }) => (
              <div key={label}>
                <h3>{t(label)}</h3>
                <ul>{data.map(([value, count]) => <li key={value}>{value} · {count}</li>)}</ul>
              </div>
            ))}
          </div>
          <button className="button" type="button" onClick={() => exportCsv('gamertoollab-backlinks.csv', [
            [t('Page source'), t('Page cible'), t('Ancre'), 'Follow', t('Statut')],
            ...rows.map((row) => [row.source, row.target, row.anchor, row.follow == null ? '' : row.follow ? 'follow' : 'nofollow', row.status]),
          ])}>{t('Exporter CSV')}</button>
          <div className="seo-table-wrap">
            <table className="seo-table">
              <thead><tr>{[t('Page source'), t('Page cible'), t('Ancre'), 'Follow', t('Statut')].map((label) => <th key={label} scope="col">{label}</th>)}</tr></thead>
              <tbody>{rows.map((row, index) => (
                <tr key={index}>
                  <td><SafeLink url={row.source}>{row.source}</SafeLink></td>
                  <td><SafeLink url={row.target}>{row.target}</SafeLink></td>
                  <td>{row.anchor || '—'}</td>
                  <td>{row.follow == null ? '—' : row.follow ? 'follow' : 'nofollow'}</td>
                  <td>{row.status === 'live' ? t('Actif') : row.status === 'lost' ? t('Perdu') : '—'}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  )
}

function PageAudit() {
  const { t } = useLanguage()
  const [html, setHtml] = useState('')
  const [audit, setAudit] = useState<Array<{ label: string; value: string }>>([])
  return (
    <section className="panel" aria-label={t('Audit des balises')}>
      <p>{t('Colle le code source HTML pour vérifier le titre, la description, le H1, la canonique et les directives robots.')}</p>
      <label className="tool-result">{t('Code source HTML')}
        <textarea rows={6} maxLength={1000000} value={html} onChange={(event) => setHtml(event.target.value)} />
      </label>
      <div className="seo-actions">
        <button className="button primary" type="button" disabled={!html.trim()} onClick={() => {
          const preview = document.createElement('template')
          preview.innerHTML = html
          const dom = preview.content
          const headings = [...dom.querySelectorAll('h1')].map((tag) => tag.textContent?.trim()).filter(Boolean)
          const robots = [...dom.querySelectorAll('meta[name="robots" i], meta[name="googlebot" i]')]
            .map((tag) => tag.getAttribute('content')?.trim()).filter(Boolean)
          setAudit([
            { label: 'Titre', value: dom.querySelector('title')?.textContent?.trim() ?? '' },
            { label: 'Meta description', value: dom.querySelector('meta[name="description" i]')?.getAttribute('content')?.trim() ?? '' },
            { label: 'Titres H1', value: headings.length ? `${headings.length} · ${headings.join(' / ')}` : '' },
            { label: 'URL canonique', value: dom.querySelector('link[rel~="canonical" i]')?.getAttribute('href')?.trim() ?? '' },
            { label: 'Directives robots', value: robots.join(' / ') },
          ])
        }}>{t('Vérifier les balises')}</button>
      </div>
      {audit.length > 0 && <dl className="information-details">{audit.map(({ label, value }) =>
        <div key={label}><dt>{t(label)}</dt><dd>{value ? value.slice(0, 1000) : t('Absent du HTML fourni')}</dd></div>,
      )}</dl>}
    </section>
  )
}

export function SeoWorkspace({ live }: { live: boolean }) {
  const { t } = useLanguage()
  const [mode, setMode] = useState<Mode>('keywords')
  const modes = [
    ['keywords', 'Mots-clés et SERP'], ['backlinks', 'Backlinks'], ['audit', 'Audit HTML'],
  ] as const

  return (
    <div className="seo-stack">
      <div className="seo-actions" role="group" aria-label={t('Mode d’analyse SEO')}>
        {modes.map(([id, label]) => (
          <button type="button" className={mode === id ? 'button primary' : 'button'} key={id}
            aria-pressed={mode === id} onClick={() => setMode(id)}>{t(label)}</button>
        ))}
      </div>
      <p>{live
        ? t('Les recherches en direct utilisent le crédit DataForSEO. Les imports restent disponibles.')
        : t('Utilise les imports manuels pour analyser tes données. La recherche automatique est disponible aux administrateurs avec DataForSEO configuré.')}</p>
      <div hidden={mode !== 'keywords'}><KeywordResearch live={live} /></div>
      <div hidden={mode !== 'backlinks'}><BacklinkResearch live={live} /></div>
      <div hidden={mode !== 'audit'}><PageAudit /></div>
    </div>
  )
}
