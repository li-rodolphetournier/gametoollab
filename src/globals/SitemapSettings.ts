import type { GlobalConfig } from 'payload'

const adminOnly: NonNullable<GlobalConfig['access']>['read'] = ({ req }) => req.user?.role === 'admin'

export const SitemapSettings: GlobalConfig = {
  slug: 'sitemap-settings',
  label: 'Sitemap',
  admin: { group: 'Référencement' },
  access: { read: adminOnly, update: adminOnly },
  fields: [
    {
      name: 'sitemapLink',
      type: 'ui',
      admin: { components: { Field: '/globals/SitemapLink#SitemapLink' } },
    },
    {
      name: 'includeHomePages',
      type: 'checkbox',
      label: 'Inclure les pages d’accueil',
      defaultValue: true,
      admin: { description: 'Ajoute les accueils français et anglais au sitemap.' },
    },
    {
      name: 'includeInformationPages',
      type: 'checkbox',
      label: 'Inclure les pages d’information',
      defaultValue: true,
      admin: { description: 'Ajoute Contact, Mentions légales et Confidentialité lorsque leurs informations ont été confirmées.' },
    },
    {
      name: 'includeToolPages',
      type: 'checkbox',
      label: 'Inclure les outils et catégories publiés',
      defaultValue: true,
      admin: { description: 'Chaque fiche outil peut aussi être retirée du sitemap individuellement.' },
    },
  ],
}
