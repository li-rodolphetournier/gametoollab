import type { Entry } from './tier-list-storage'

type Genre = readonly [french: string, english: string, color: string, icon: string]

const genres = [
  ['Action', 'Action', '#fb923c', 'M35 10 18 32h12l-3 15 18-23H33z'],
  ['Aventure', 'Adventure', '#34d399', 'M13 44 31 16l11 15 7-8 12 21z'],
  ['Jeu de rôle', 'Role-playing', '#c084fc', 'M32 10 47 21l-5 18-10 10-10-10-5-18z M32 10v39'],
  ['Plateforme', 'Platformer', '#f472b6', 'M12 43h14V33h13V23h13V13h13'],
  ['Stratégie', 'Strategy', '#eab308', 'M19 44h30M24 43l5-14h10l5 14M25 29l-4-14h8l5 7 5-7h8l-4 14z'],
  ['Simulation', 'Simulation', '#38bdf8', 'M14 18h40v25H14zM20 33h28M25 26v14m17-18v15'],
  ['Course', 'Racing', '#fb7185', 'M16 40V14h7c8-6 14 6 25 0v15c-10 6-16-6-25 0H16M30 14v15m9-14v15'],
  ['Combat', 'Fighting', '#f87171', 'M18 45 47 15m-4 0h8v8M17 15l31 30m-1-8 8 8m-31-8-8 8'],
  ['Tir', 'Shooter', '#22d3ee', 'M34 11v9m0 16v9M17 28h9m16 0h9M23 20l5-5h12l5 5v16l-5 5H28l-5-5z'],
  ['Réflexion', 'Puzzle', '#4ade80', 'M20 16h13v6c0 3 6 3 6 0v-6h10v13h-6c-3 0-3 6 0 6h6v10H35v-6c0-3-6-3-6 0v6H20z'],
  ['Horreur', 'Horror', '#a78bfa', 'M17 44V29c0-11 7-17 17-17s17 6 17 17v15l-8-5-9 5-9-5zM28 29v4m12-4v4'],
  ['Survie', 'Survival', '#fbbf24', 'M19 45 34 15l15 30zM28 45l6-14 6 14M12 45h44'],
  ['Infiltration', 'Stealth', '#94a3b8', 'M13 29s8-10 21-10 21 10 21 10-8 10-21 10-21-10-21-10zm21-5v10'],
  ['Roguelite', 'Roguelite', '#818cf8', 'M20 22a16 16 0 1 1-2 15m2-15h11m-11 0V12'],
  ['Rythme', 'Rhythm', '#e879f9', 'M13 31h9l5-14 8 26 6-22 5 10h10'],
  ['Sport', 'Sports', '#2dd4bf', 'M19 15h30v30H19zM34 15v30m-15-9h9V24h-9m30 12h-9V24h9'],
] as const satisfies readonly Genre[]

function illustration(color: string, icon: string) {
  // All drawing commands are fixed above; no user or third-party SVG is embedded.
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="72" height="56" viewBox="0 0 72 56"><rect width="72" height="56" rx="8" fill="#172034"/><rect x="3" y="3" width="66" height="50" rx="6" fill="none" stroke="${color}" opacity=".55"/><path d="${icon}" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  )
}

export function genreTemplate(language: string) {
  const english = language.toLowerCase().split('-')[0] === 'en'
  return {
    title: english ? 'Video game genres' : 'Genres de jeux vidéo',
    entries: (): Entry[] => genres.map(([fr, en, color, icon]) => ({
      id: crypto.randomUUID(),
      label: english ? en : fr,
      rank: 'pending',
      image: illustration(color, icon),
    })),
  }
}

const playStyles = [
  ['Solo', 'Solo', '#38bdf8', 'M22 43v-4a10 10 0 0 1 20 0v4zM32 13a7 7 0 1 0 0 14 7 7 0 0 0 0-14z'],
  ['Coop locale', 'Local co-op', '#4ade80', 'M13 44v-5a8 8 0 0 1 16 0v5zm22 0v-5a8 8 0 0 1 16 0v5zM21 15a6 6 0 1 0 0 12 6 6 0 0 0 0-12zm22 0a6 6 0 1 0 0 12 6 6 0 0 0 0-12z'],
  ['Coop en ligne', 'Online co-op', '#2dd4bf', 'M11 28c10-11 32-11 42 0M18 35c8-8 20-8 28 0m-21 7c4-4 10-4 14 0m-7 6v1'],
  ['Compétition', 'Competitive', '#fbbf24', 'M23 13h18v14a9 9 0 0 1-18 0zm0 4h-9v5a9 9 0 0 0 9 9m18-14h9v5a9 9 0 0 1-9 9m-9 5v8m-8 0h16'],
  ['Portable', 'Handheld', '#f472b6', 'M11 18h42v26H11zm12 4h18v18H23zm-7 5v8m-4-4h8m26-3h1m2 6h1'],
  ['Sur canapé', 'Couch gaming', '#c084fc', 'M16 33V22a5 5 0 0 1 5-5h22a5 5 0 0 1 5 5v11m-30-4h28m-34 2h6v8h28v-8h6v14H12z'],
  ['Clavier et souris', 'Mouse and keyboard', '#60a5fa', 'M9 29h27v15H9zm5 5h16m-16 5h16m15-19a7 7 0 0 1 14 0v13a7 7 0 0 1-14 0zm7-5v7'],
  ['Réalité virtuelle', 'Virtual reality', '#fb923c', 'M14 20h36v18H39l-7-6-7 6H14zm8 8h4m12 0h4m-28 1H9m41 0h5'],
] as const satisfies readonly Genre[]

function playStylesTemplate(language: string) {
  const english = language.toLowerCase().split('-')[0] === 'en'
  return {
    title: english ? 'Ways to play' : 'Façons de jouer',
    entries: (): Entry[] => playStyles.map(([fr, en, color, icon]) => ({
      id: crypto.randomUUID(), label: english ? en : fr, rank: 'pending', image: illustration(color, icon),
    })),
  }
}

export function illustratedTierTemplates(language: string) {
  return [
    { id: 'genres', count: genres.length, ...genreTemplate(language) },
    { id: 'play-styles', count: playStyles.length, ...playStylesTemplate(language) },
  ]
}
