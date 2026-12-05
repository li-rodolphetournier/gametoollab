import type { CollectionConfig, Where } from 'payload'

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
      return { and: [{ author: { equals: user.id } }, { status: { equals: 'draft' } }] }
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
