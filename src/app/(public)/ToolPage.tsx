import type { Metadata } from 'next'
import Link from 'next/link'
import { toolSections } from '../../tools/navigation'
import { CatalogIcon } from './CatalogIcon'
import { ToolEditorialGuide } from './EditorialGuide'
import { notFound } from 'next/navigation'
import { cache } from 'react'
import { DownloadCalculator } from '../../tools/DownloadCalculator'
import { AnagramGenerator } from '../../tools/AnagramGenerator'
import { DiscordBioGenerator } from '../../tools/DiscordBioGenerator'
import { GameStorageCalculator } from '../../tools/GameStorageCalculator'
import { MouseSensitivityConverter } from '../../tools/MouseSensitivityConverter'
import { GameCostCalculator } from '../../tools/GameCostCalculator'
import { GamePicker } from '../../tools/GamePicker'
import { ReactionTest } from '../../tools/ReactionTest'
import { GamepadTester } from '../../tools/GamepadTester'
import { CharacterNameGenerator, ClanNameGenerator, NameGenerator } from '../../tools/NameGenerator'
import { FantasyTextGenerator, LoremIpsumGenerator, TextCaseConverter } from '../../tools/TextTools'
import { TierList } from '../../tools/TierList'
import { guideForTool, guideHref } from '../../tools/practical-guides'
import { frenchToolSearchCopy } from '../../tools/tool-search-copy'
import { toolCatalog } from '../../tools/catalog'
import { publishedTools } from '../../tools/public-catalog'

import { catalogHref, pageAlternates } from '../../tools/routes'
import { translate } from '../../tools/translate'
import { availableLanguages } from '../../tools/available-languages'
import { seoMetadata } from '../../tools/seo-metadata'
import { toolHref } from '../../tools/routes'
import type { SiteLanguage } from '../../tools/site-languages'
import './guides/guides.css'
import './detail-styles.css'
import './tool-styles.css'
import './tool-design.css'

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
  'convertisseur-casse-texte': TextCaseConverter,
  'generateur-anagrammes': AnagramGenerator,
  'generateur-lorem-ipsum': LoremIpsumGenerator,
  'generateur-texte-elfique': FantasyTextGenerator,
}

const getTool = cache(async (slug: string, language: SiteLanguage) => {
  const entry = toolCatalog.find((tool) => (language.code === 'fr' ? tool.slug : tool.englishSlug) === slug)
  if (!entry) return undefined
  return (await publishedTools(language)).find((tool) => tool.slug === entry.slug)
})

export async function toolMetadata(slug: string, language: SiteLanguage): Promise<Metadata> {
  const tool = await getTool(slug, language)
  if (!tool) return {}
  const available = (await availableLanguages())
    .filter((entry) => entry.id === undefined || tool.translatedLanguageIds.includes(entry.id))
    .map((entry) => entry.code)

  const copy = language.code === 'fr' ? frenchToolSearchCopy[tool.slug] : undefined
  return seoMetadata({
    title: copy?.title ?? (tool.seoTitle || tool.title),
    description: copy?.description ?? (tool.metaDescription || tool.description),
    path: toolHref(tool, language.code), alternates: pageAlternates(language.code, available, tool.slug),
    canonicalPath: tool.canonicalPath, socialTitle: tool.socialTitle, socialDescription: tool.socialDescription,
    socialImagePath: tool.socialImagePath, index: tool.robotsIndex && available.includes(language.code),
  })
}

export async function ToolPage({ slug, language }: { slug: string; language: SiteLanguage }) {
  const tool = await getTool(slug, language)
  if (!tool) notFound()
  const Tool = components[tool.slug]
  const copy = language.code === 'fr' ? frenchToolSearchCopy[tool.slug] : undefined
  const guide = language.code === 'fr' ? guideForTool(tool.slug) : undefined
  const t = (message: string) => translate(language.code, message, undefined, language.translations)

  return (
    <main className={`shell tool-page tool-stage category-${toolSections.find((section) => section.title === tool.category)?.id ?? "decouverte"}`}>
      <header className="tool-stage__masthead">
        <div className="tool-stage__copy">
          <Link className="back-link" href={catalogHref(language.code)}>← {t("Tous les outils")}</Link>
          <div className="tool-stage__eyebrow">
            <span className="catalog-icon tool-category-icon" aria-hidden="true"><CatalogIcon name={tool.slug} kind="tool" /></span>
            <span className="category">{t(tool.category)}</span>
          </div>
          <h1>{copy?.heading ?? tool.title}</h1>
          <p className="tool-intro">{copy?.description ?? tool.description}</p>
          {language.id !== undefined && !tool.translatedLanguageIds.includes(language.id) && (
            <p className="tool-intro" lang="en">This tool’s description is currently available in English.</p>
          )}
        </div>
      </header>
      <div className="tool-stage__workspace"><Tool /></div>
      <ToolEditorialGuide slug={tool.slug} language={language.code} />
      {(copy || guide) && <section className="panel gt-tool-explainer">
        <h2>{copy ? 'Comment lire le résultat' : 'Du calcul au réglage en jeu'}</h2>
        {copy && <p>{copy.example}</p>}
        {guide && <p>Voir le guide : <Link href={guideHref(guide.slug)}>{guide.title}</Link></p>}
      </section>}
    </main>
  )
}
