import type { CollectionConfig, Where } from 'payload'
import { practicalGuides } from '../tools/practical-guides'

const published: Where = { status: { equals: 'published' } }

export const GuideTranslations: CollectionConfig = {
  slug: 'guide-translations',
  labels: { singular: 'Traduction de guide', plural: 'Traductions des guides' },
  admin: {
    group: 'Contenu', useAsTitle: 'title',
    defaultColumns: ['title', 'sourceSlug', 'language', 'status', 'updatedAt'],
    description: 'Traductions éditoriales vérifiées des guides français. Une version par guide et langue.',
  },
  access: {
    read: ({ req }) => req.user?.role === 'admin' ? true : published,
    create: ({ req }) => req.user?.role === 'admin',
    update: ({ req }) => req.user?.role === 'admin',
    delete: ({ req }) => req.user?.role === 'admin',
  },
  fields: [
    {
      name: 'sourceSlug', type: 'select', label: 'Article français d’origine',
      required: true,
      options: practicalGuides.map(({ slug, title }) => ({ label: title, value: slug })),
    },
    { name: 'language', type: 'select', label: 'Langue', required: true,
      defaultValue: 'en', options: [{ label: 'English', value: 'en' }] },
    { name: 'translatedSlug', type: 'text', label: 'Slug anglais', required: true, unique: true,
      validate: (value: string | null | undefined) =>
        Boolean(value && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) || 'Utilise des mots minuscules séparés par des tirets.' },
    { name: 'title', type: 'text', label: 'Titre H1', required: true },
    { name: 'description', type: 'textarea', label: 'Description / introduction', required: true },
    { name: 'answer', type: 'textarea', label: 'Réponse courte', required: true },
    { name: 'action', type: 'text', label: 'Texte du bouton vers l’outil', required: true },
    {
      name: 'sections', type: 'json', label: 'Sections traduites (JSON)', required: true,
      admin: { description: 'Tableau des sections : [{"title":"...","paragraphs":["..."],"steps":["..."]}]. Reprendre toutes les sections de la version française.' },
    },
    {
      name: 'sources', type: 'json', label: 'Sources (JSON)',
      admin: { description: 'Tableau facultatif [{"label":"...","href":"https://..."}] ; sinon sources françaises conservées.' },
    },
    { name: 'seoTitle', type: 'text', label: 'Meta title', maxLength: 80 },
    { name: 'metaDescription', type: 'textarea', label: 'Meta description', maxLength: 200 },
    { name: 'focusKeyphrase', type: 'text', label: 'Mot-clé principal' },
    { name: 'featuredImage', type: 'text', label: 'URL image mise en avant' },
    { name: 'status', type: 'select', label: 'Publication', defaultValue: 'draft',
      options: [{ label: 'Brouillon', value: 'draft' }, { label: 'Publié', value: 'published' }], required: true },
    { name: 'robotsIndex', type: 'checkbox', label: 'Autoriser l’indexation', defaultValue: true },
    { name: 'includeInSitemap', type: 'checkbox', label: 'Inclure dans le sitemap', defaultValue: true },
  ],
}
