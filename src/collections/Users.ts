import type { CollectionConfig } from 'payload'

export const Users: CollectionConfig = {
  slug: 'users',
  auth: {
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    tokenExpiration: 60 * 60,
  },
  admin: { useAsTitle: 'email' },
  access: {
    admin: ({ req: { user } }) => Boolean(user),
    create: ({ req: { user } }) => user?.role === 'admin',
    read: ({ req: { user } }) => {
      if (!user) return false
      return user.role === 'admin' || { id: { equals: user.id } }
    },
    update: ({ req: { user } }) => user?.role === 'admin',
    delete: ({ req: { user } }) => user?.role === 'admin',
  },
  hooks: {
    beforeChange: [
      ({ operation, req }) => {
        if (operation === 'create' && !req.user && req.context.bootstrapAdmin !== true) {
          throw new Error('Account creation requires an administrator.')
        }
      },
    ],
  },
  fields: [
    {
      name: 'role',
      type: 'select',
      options: ['admin', 'writer'],
      defaultValue: 'writer',
      required: true,
      access: {
        create: ({ req }) => req.user?.role === 'admin' || req.context.bootstrapAdmin === true,
        update: ({ req: { user } }) => user?.role === 'admin',
      },
    },
  ],
}
