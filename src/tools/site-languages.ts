export type LanguageOption = { code: string; name: string; direction: 'ltr' | 'rtl' }
export type SiteLanguage = LanguageOption & {
  id?: number
  translations?: Record<string, string>
}

export const french: SiteLanguage = { code: 'fr', name: 'Français', direction: 'ltr' }
export const english: SiteLanguage = { code: 'en', name: 'English', direction: 'ltr' }

export function translationId(value: number | { id: number } | null | undefined) {
  return typeof value === 'object' ? value?.id : value
}
