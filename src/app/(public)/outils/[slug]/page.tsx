import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { cache } from 'react'
import { DownloadCalculator } from '../../../../tools/DownloadCalculator'
import { DiscordBioGenerator } from '../../../../tools/DiscordBioGenerator'
import { GameStorageCalculator } from '../../../../tools/GameStorageCalculator'
import { MouseSensitivityConverter } from '../../../../tools/MouseSensitivityConverter'
import { GameCostCalculator } from '../../../../tools/GameCostCalculator'
import { GamePicker } from '../../../../tools/GamePicker'
import { ReactionTest } from '../../../../tools/ReactionTest'
import { GamepadTester } from '../../../../tools/GamepadTester'
import { CharacterNameGenerator, ClanNameGenerator, NameGenerator } from '../../../../tools/NameGenerator'
import { TierList } from '../../../../tools/TierList'
import { findTool } from '../../../../tools/catalog'
import { publishedTools } from '../../../../tools/public-catalog'

export const dynamic = 'force-dynamic'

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

type Props = { params: Promise<{ slug: string }> }

const getTool = cache(async (slug: string) => {
  if (!findTool(slug)) return undefined
  return (await publishedTools()).find((tool) => tool.slug === slug)
})

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const tool = await getTool((await params).slug)
  return tool ? { title: tool.title, description: tool.description } : {}
}

export default async function ToolPage({ params }: Props) {
  const tool = await getTool((await params).slug)
  if (!tool) notFound()
  const Tool = components[tool.slug]

  return (
    <main className="shell tool-page">
      <Link className="back-link" href="/#outils">← Tous les outils</Link>
      <span className="category">{tool.category}</span>
      <h1>{tool.title}</h1>
      <p className="tool-intro">{tool.description}</p>
      <Tool />
    </main>
  )
}
