import type { GlobalConfig } from 'payload'

const adminOnly: NonNullable<GlobalConfig['access']>['read'] = ({ req }) => req.user?.role === 'admin'

export const SitemapSettings: GlobalConfig = {
  slug: 'sitemap-settings',
  label: 'Sitemap',
  admin: { group: 'R�f�rencement' },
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
      label: 'Inclure les pages d'accueil',
      defaultValue: true,
      admin: { description: 'Ajoute les accueils fran�ais et anglais au sitemap.' },
    },
    {
      name: 'includeInformationPages',
      type: 'checkbox',
      label: 'Inclure les pages d'information',
      defaultValue: true,
      admin: { description: 'Ajoute Contact, Mentions l�gales et Confidentialit� lorsque leurs informations ont �t� confirm�es.' },
    },
    {
      name: 'includeToolPages',
      type: 'checkbox',
      label: 'Inclure les outils et cat�gories publi�s',
      defaultValue: true,
      admin: { description: 'Chaque fiche outil peut aussi �tre retir�e du sitemap individuellement.' },
    },
  ],
}
