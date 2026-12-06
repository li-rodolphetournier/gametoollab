import { toolCatalog, type ToolSlug } from './catalog'
import type { Language } from './translate'

export const siteUrl = new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://gametoollab.com')

export function homeHref(language: Language) {
  return language === 'en' ? '/en' : '/'
}

export function toolHref(tool: { slug: string; englishSlug: string }, language: Language) {
  return language === 'en' ? `/en/tools/${tool.englishSlug}` : `/outils/${tool.slug}`
}

export function catalogHref(language: Language, section = 'outils') {
  return `${homeHref(language)}#${section}`
}

export function alternateHref(path: string, language: Language) {
  const alternate = language === 'fr' ? 'en' : 'fr'
  const tool = toolCatalog.find((entry) => toolHref(entry, language) === path)
  return tool ? toolHref(tool, alternate) : homeHref(alternate)
}

export function pageAlternates(language: Language, slug?: ToolSlug) {
  const tool = slug && toolCatalog.find((entry) => entry.slug === slug)
  const fr = tool ? toolHref(tool, 'fr') : homeHref('fr')
  const en = tool ? toolHref(tool, 'en') : homeHref('en')
  return { canonical: language === 'fr' ? fr : en, languages: { fr, en, 'x-default': fr } }
}
