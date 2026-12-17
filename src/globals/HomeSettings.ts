import type { GlobalConfig } from 'payload'

const adminOnly: NonNullable<GlobalConfig['access']>['read'] = ({ req }) => req.user?.role === 'admin'

export const HomeSettings: GlobalConfig = {
  slug: 'home-settings',
  label: 'Page d’accueil',
  admin: { group: 'Contenu' },
  access: { read: adminOnly, update: adminOnly },
  fields: [
    {
      name: 'showPracticalGuides',
      type: 'checkbox',
      label: 'Afficher le bloc Guides pratiques',
      defaultValue: true,
      admin: {
        description: 'Active ou masque la section complète sur la page d’accueil, sans supprimer les articles ni modifier leur référencement.',
      },
    },
  ],
}
