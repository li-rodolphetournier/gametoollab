'use client'

import { createContext, useContext, type ReactNode } from 'react'
import { translate } from './translate'
import { french, type LanguageOption, type SiteLanguage } from './site-languages'

const LanguageContext = createContext<{ language: SiteLanguage; options: LanguageOption[] }>({
  language: french,
  options: [french],
})

export function LanguageProvider({ language, options, children }: {
  language: SiteLanguage; options: LanguageOption[]; children: ReactNode
}) {
  return <LanguageContext.Provider value={{ language, options }}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const { language, options } = useContext(LanguageContext)
  return {
    language: language.code,
    options,
    t: (message: string, values?: Record<string, string | number>) =>
      translate(language.code, message, values, language.translations),
  }
}
