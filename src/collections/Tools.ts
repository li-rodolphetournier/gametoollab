import type { CollectionConfig, Where } from 'payload'
import { validateLocalPath } from '../tools/seo-metadata'

const published: Where = { status: { equals: 'published' } }

export const Tools: CollectionConfig = {
  slug: 'tools',
  admin: { useAsTitle: 'title' },
  access: {
    create: ({ req: { user } }) => Boolean(user),
    read: ({ req: { user } }) => {
      if (!user) return published
      if (user.role === 'admin') return true
      return { or: [published, { author: { equals: user.id } }] }
    },
    update: ({ req: { user } }) => {
      if (!user) return false
      if (user.role === 'admin') return true
      return { author: { equals: user.id }, status: { equals: 'draft' } }
    },
    delete: ({ req: { user } }) => user?.role === 'admin',
  },
  hooks: {
    beforeChange: [
      ({ data, operation, req: { user } }) => {
        if (operation === 'create' && user) data.author = user.id
        return data
      },
    ],
  },
  fields: [
    { name: 'title', type: 'text', localized: true, required: true },
    { name: 'slug', type: 'text', required: true, unique: true },
    { name: 'description', type: 'textarea', localized: true },
    { name: 'focusKeyphrase', type: 'text', label: 'Expression cl� cible (rep�re �ditorial)', localized: true },
    { name: 'seoTitle', type: 'text', label: 'Titre SEO', localized: true, maxLength: 80 },
    { name: 'metaDescription', type: 'textarea', label: 'M�ta description', localized: true, maxLength: 200 },
    { name: 'socialTitle', type: 'text', label: 'Titre du partage social', localized: true },
    { name: 'socialDescription', type: 'textarea', label: 'Description du partage social', localized: true },
    { name: 'socialImagePath', type: 'text', label: 'Chemin de l'image sociale', localized: true, validate: validateLocalPath },
    {
      name: 'canonicalPath', type: 'text', label: 'Chemin canonique personnalis�', localized: true,
      validate: validateLocalPath,
      access: { create: ({ req: { user } }) => user?.role === 'admin', update: ({ req: { user } }) => user?.role === 'admin' },
    },
    {
      name: 'robotsIndex', type: 'checkbox', label: "Autoriser l'indexation", defaultValue: true,
      access: { create: ({ req: { user } }) => user?.role === 'admin', update: ({ req: { user } }) => user?.role === 'admin' },
    },
    {
      name: 'additionalTranslations',
      type: 'array',
      label: 'Autres langues',
      labels: { singular: 'Traduction', plural: 'Traductions' },
      fields: [
        { name: 'language', type: 'relationship', relationTo: 'site-languages', label: 'Langue', required: true },
        { name: 'title', type: 'text', label: 'Titre', required: true },
        { name: 'description', type: 'textarea', label: 'Description', required: true },
        { name: 'seoTitle', type: 'text', label: 'Titre SEO' },
        { name: 'metaDescription', type: 'textarea', label: 'M�ta description' },
        { name: 'socialTitle', type: 'text', label: 'Titre social' },
        { name: 'socialDescription', type: 'textarea', label: 'Description sociale' },
        { name: 'socialImagePath', type: 'text', label: 'Image sociale', validate: validateLocalPath },
      ],
    },
    {
      name: 'includeInSitemap',
      type: 'checkbox',
      label: 'Inclure dans le sitemap',
      defaultValue: true,
      admin: {
        position: 'sidebar',
        description: 'S'applique aux deux langues apr�s publication. La page reste accessible si l'option est d�coch�e.',
      },
      access: {
        create: ({ req: { user } }) => user?.role === 'admin',
        update: ({ req: { user } }) => user?.role === 'admin',
      },
    },
    {
      name: 'author',
      type: 'relationship',
      relationTo: 'users',
      access: { update: () => false },
    },
    {
      name: 'status',
      type: 'select',
      options: ['draft', 'published'],
      required: true,
      defaultValue: 'draft',
      access: {
        create: ({ req: { user } }) => user?.role === 'admin',
        update: ({ req: { user } }) => user?.role === 'admin',
      },
    },
  ],
}
