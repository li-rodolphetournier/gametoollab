'use client'

import { createContext, useContext, type ReactNode } from 'react'
import { translate, type Language } from './translate'

const LanguageContext = createContext<Language>('fr')

export function LanguageProvider({ language, children }: { language: Language; children: ReactNode }) {
  return <LanguageContext.Provider value={language}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const language = useContext(LanguageContext)
  return {
    language,
    t: (message: string, values?: Record<string, string | number>) => translate(language, message, values),
  }
}
