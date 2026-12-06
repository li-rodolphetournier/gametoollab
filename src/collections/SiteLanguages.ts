import type { CollectionConfig } from 'payload'
import { englishMessages } from '../tools/translate'

const reserved = new Set(['fr', 'en', 'admin', 'api', 'outils', 'tools'])

function validateCode(value: string | null | undefined) {
  if (!value || !/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/.test(value) || reserved.has(value)) {
    return 'Utilise un code de langue en minuscules, par exemple es, de ou pt-br. Les codes fr et en sont déjà intégrés.'
  }
  try {
    Intl.getCanonicalLocales(value)
    return true
  } catch {
    return 'Ce code de langue est invalide.'
  }
}

function validateTranslations(value: unknown) {
  if (value == null) return true
  if (typeof value !== 'object' || Array.isArray(value)) {
    return 'Colle un objet JSON avec les textes sources et leurs traductions.'
  }

  for (const [source, translation] of Object.entries(value)) {
    if (!Object.hasOwn(englishMessages, source)) return `Clé inconnue : ${source}`
    if (typeof translation !== 'string' || !translation.trim()) return `Traduction vide ou invalide : ${source}`
    const placeholders = Array.from(source.matchAll(/\{\w+\}/g), ([token]) => token)
    if (placeholders.some((token) => !translation.includes(token))) return `Conserve les variables de ce texte : ${source}`
  }
  return true
}

export const SiteLanguages: CollectionConfig = {
  slug: 'site-languages',
  labels: { singular: 'Langue', plural: 'Langues' },
  admin: { group: 'Référencement', useAsTitle: 'name', defaultColumns: ['name', 'code', 'enabled'] },
  access: {
    read: ({ req }) => req.user?.role === 'admin' || { enabled: { equals: true } },
    create: ({ req }) => req.user?.role === 'admin',
    update: ({ req }) => req.user?.role === 'admin',
    delete: ({ req }) => req.user?.role === 'admin',
  },
  fields: [
    { name: 'name', type: 'text', label: 'Nom affiché', required: true },
    {
      name: 'code', type: 'text', label: 'Code de langue', required: true, unique: true,
      validate: validateCode,
      access: { update: () => false },
      admin: { description: 'Utilisé dans l’URL. Exemple : es pour l’espagnol ou pt-br pour le portugais du Brésil. Fixé après création.' },
    },
    { name: 'enabled', type: 'checkbox', label: 'Afficher sur le site', defaultValue: false },
    {
      name: 'direction',
      type: 'select',
      label: 'Sens de lecture',
      options: [{ label: 'Gauche à droite', value: 'ltr' }, { label: 'Droite à gauche', value: 'rtl' }],
      defaultValue: 'ltr',
      required: true,
    },
    {
      name: 'template',
      type: 'ui',
      admin: { components: { Field: '/collections/LanguageTemplate#LanguageTemplate' } },
    },
    {
      name: 'translations',
      type: 'json',
      label: 'Traductions de l’interface',
      validate: validateTranslations,
      admin: { description: 'Garde les clés du modèle, remplace leurs valeurs et conserve les variables entre accolades. Les textes manquants utilisent l’anglais.' },
    },
  ],
}
