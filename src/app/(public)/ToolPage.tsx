import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { cache } from 'react'
import { DownloadCalculator } from '../../tools/DownloadCalculator'
import { DiscordBioGenerator } from '../../tools/DiscordBioGenerator'
import { GameStorageCalculator } from '../../tools/GameStorageCalculator'
import { MouseSensitivityConverter } from '../../tools/MouseSensitivityConverter'
import { GameCostCalculator } from '../../tools/GameCostCalculator'
import { GamePicker } from '../../tools/GamePicker'
import { ReactionTest } from '../../tools/ReactionTest'
import { GamepadTester } from '../../tools/GamepadTester'
import { CharacterNameGenerator, ClanNameGenerator, NameGenerator } from '../../tools/NameGenerator'
import { TierList } from '../../tools/TierList'
import { toolCatalog } from '../../tools/catalog'
import { publishedTools } from '../../tools/public-catalog'

import { catalogHref, pageAlternates } from '../../tools/routes'
import { translate, type Language } from '../../tools/translate'

const components = {
  'generateur-pseudo-gaming': NameGenerator,
  'calculateur-temps-telechargement': DownloadCalculator,
  'createur-tier-list': TierList,
  'generateur-nom-personnage': CharacterNameGenerator,
  'test-manette': GamepadTester,
  'generateur-nom-clan': ClanNameGenerator,
  'cout-par-heure-de-jeu': GameCostCalculator,
  'test-de-reflexes': ReactionTest,
  'choisir-son-prochain-jeu': GamePicker,
  'convertisseur-sensibilite-souris': MouseSensitivityConverter,
  'calculateur-stockage-jeux': GameStorageCalculator,
  'generateur-bio-discord': DiscordBioGenerator,
}

const getTool = cache(async (slug: string, language: Language) => {
  const entry = toolCatalog.find((tool) => (language === 'en' ? tool.englishSlug : tool.slug) === slug)
  if (!entry) return undefined
  return (await publishedTools(language)).find((tool) => tool.slug === entry.slug)
})

export async function toolMetadata(slug: string, language: Language): Promise<Metadata> {
  const tool = await getTool(slug, language)
  return tool
    ? { title: tool.title, description: tool.description, alternates: pageAlternates(language, tool.slug) }
    : {}
}

export async function ToolPage({ slug, language }: { slug: string; language: Language }) {
  const tool = await getTool(slug, language)
  if (!tool) notFound()
  const Tool = components[tool.slug]

  return (
    <main className="shell tool-page">
      <Link className="back-link" href={catalogHref(language)}>← {translate(language, "Tous les outils")}</Link>
      <span className="category">{translate(language, tool.category)}</span>
      <h1>{tool.title}</h1>
      <p className="tool-intro">{tool.description}</p>
      <Tool />
    </main>
  )
}
