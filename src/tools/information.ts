export const informationPages = {
  about: { fr: 'a-propos', en: 'about', title: 'À propos' },
  legal: { fr: 'mentions-legales', en: 'legal-notice', title: 'Mentions légales' },
  privacy: { fr: 'politique-de-confidentialite', en: 'privacy-policy', title: 'Politique de confidentialité' },
  contact: { fr: 'contact', en: 'contact', title: 'Contact' },
} as const

export type InformationPage = keyof typeof informationPages

export function informationHref(page: InformationPage, language: string) {
  const { fr, en } = informationPages[page]
  return language === 'fr' ? `/${fr}` : `/${language}/${en}`
}
