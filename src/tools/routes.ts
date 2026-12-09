import { informationHref, informationPages, type InformationPage } from './information'
import { toolCatalog, type ToolSlug } from './catalog'
import type { Language } from './translate'

export const siteUrl = new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://gamertoollab.com')

export function homeHref(language: Language) {
  return language === 'fr' ? '/' : `/${language}`
}

export function toolHref(tool: { slug: string; englishSlug: string }, language: Language) {
  return language === 'fr' ? `/outils/${tool.slug}` : `/${language}/tools/${tool.englishSlug}`
}

export function catalogHref(language: Language, section = 'outils') {
  return `${homeHref(language)}#${section}`
}

export function alternateHref(path: string, language: Language, target: Language) {
  const page = (Object.keys(informationPages) as InformationPage[]).find((key) => informationHref(key, language) === path)
  if (page) return informationHref(page, target)
  const tool = toolCatalog.find((entry) => toolHref(entry, language) === path)
  return tool ? toolHref(tool, target) : homeHref(target)
}

export function pageAlternates(language: Language, available: Language[], slug?: ToolSlug) {
  const tool = slug && toolCatalog.find((entry) => entry.slug === slug)
  const href = (code: Language) => tool ? toolHref(tool, code) : homeHref(code)
  const languages = Object.fromEntries(available.map((code) => [code, href(code)]))
  return { canonical: href(language), languages: { ...languages, 'x-default': href('fr') } }
}
