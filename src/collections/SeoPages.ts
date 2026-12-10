import type { CollectionConfig } from 'payload'
import { seoPageDefaults } from '../tools/seo-page-defaults'
import { validateLocalPath } from '../tools/seo-metadata'

export const SeoPages: CollectionConfig = {
  slug: 'seo-pages',
  labels: { singular: 'Page SEO', plural: 'Pages SEO' },
  admin: { group: 'R�f�rencement', useAsTitle: 'key', defaultColumns: ['key', 'seoTitle', 'robotsIndex', 'includeInSitemap'] },
  access: {
    read: ({ req }) => req.user?.role === 'admin',
    create: ({ req }) => req.user?.role === 'admin',
    update: ({ req }) => req.user?.role === 'admin',
    delete: ({ req }) => req.user?.role === 'admin',
  },
  fields: [
    {
      name: 'key', label: 'Page', type: 'select', required: true, unique: true,
      options: seoPageDefaults.map(({ key, label }) => ({ label, value: key })),
      access: { update: () => false },
    },
    { name: 'heading', label: 'Titre visible (H1)', type: 'text', localized: true },
    { name: 'intro', label: 'Introduction visible', type: 'textarea', localized: true },
    { name: 'focusKeyphrase', label: 'Expression cl� cible (rep�re �ditorial)', type: 'text', localized: true },
    { name: 'seoTitle', label: 'Titre SEO', type: 'text', localized: true, maxLength: 80 },
    { name: 'metaDescription', label: 'M�ta description', type: 'textarea', localized: true, maxLength: 200 },
    { name: 'socialTitle', label: 'Titre du partage social', type: 'text', localized: true },
    { name: 'socialDescription', label: 'Description du partage social', type: 'textarea', localized: true },
    { name: 'socialImagePath', label: 'Chemin de l'image sociale', type: 'text', localized: true, validate: validateLocalPath },
    { name: 'canonicalPath', label: 'Chemin canonique personnalis�', type: 'text', localized: true, validate: validateLocalPath },
    { name: 'robotsIndex', label: "Autoriser l'indexation", type: 'checkbox', defaultValue: true },
    { name: 'includeInSitemap', label: 'Inclure dans le sitemap', type: 'checkbox', defaultValue: true },
    {
      name: 'additionalTranslations', label: 'Autres langues', type: 'array',
      fields: [
        { name: 'language', type: 'relationship', relationTo: 'site-languages', required: true },
        { name: 'heading', type: 'text', required: true },
        { name: 'intro', type: 'textarea' },
        { name: 'seoTitle', type: 'text', required: true },
        { name: 'metaDescription', type: 'textarea', required: true },
        { name: 'focusKeyphrase', type: 'text' },
        { name: 'socialTitle', type: 'text' },
        { name: 'socialDescription', type: 'textarea' },
        { name: 'socialImagePath', type: 'text', validate: validateLocalPath },
        { name: 'canonicalPath', type: 'text', validate: validateLocalPath },
      ],
    },
  ],
}
