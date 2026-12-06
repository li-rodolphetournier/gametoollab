import type { GlobalConfig } from 'payload'

const adminOnly: NonNullable<GlobalConfig['access']>['read'] = ({ req }) => req.user?.role === 'admin'

export const PublisherDetails: GlobalConfig = {
  slug: 'publisher-details',
  label: 'Éditeur et contact',
  admin: { group: 'Informations du site' },
  access: { read: adminOnly, update: adminOnly },
  fields: [
    {
      name: 'confirmed',
      type: 'checkbox',
      label: 'Afficher les informations vérifiées',
      defaultValue: false,
      admin: { description: 'Les coordonnées saisies sont rendues publiques après activation. Vérifie leur exactitude avant de cocher cette case.' },
    },
    { name: 'publisherName', label: 'Nom légal ou raison sociale', type: 'text' },
    { name: 'legalForm', label: 'Statut ou forme juridique', type: 'text' },
    { name: 'publisherAddress', label: 'Adresse professionnelle publique', type: 'textarea' },
    { name: 'contactEmail', label: 'E-mail professionnel public', type: 'email' },
    { name: 'publisherPhone', label: 'Téléphone professionnel public', type: 'text' },
    { name: 'publicationDirector', label: 'Responsable de la publication', type: 'text' },
    {
      name: 'registration',
      label: 'Immatriculation et informations complémentaires',
      type: 'textarea',
      admin: { description: 'Selon ton statut, indiquer le SIREN, le registre, le capital social et le numéro de TVA applicables.' },
    },
    { name: 'hostingName', label: 'Dénomination légale de l’hébergeur', type: 'text' },
    { name: 'hostingAddress', label: 'Adresse de l’hébergeur', type: 'textarea' },
    { name: 'hostingPhone', label: 'Téléphone de l’hébergeur', type: 'text' },
    { name: 'contactRetentionDays', label: 'Durée maximale de conservation des messages (jours)', type: 'number', min: 1 },
    {
      name: 'logRetentionDays',
      label: 'Durée maximale de conservation des journaux techniques (jours)',
      type: 'number',
      min: 0,
      admin: { description: 'Saisis 0 uniquement si aucun journal de requêtes n’est conservé.' },
    },
    {
      name: 'privacyDetails',
      label: 'Précisions sur les traitements',
      type: 'textarea',
      localized: true,
      admin: { description: 'À compléter selon les services utilisés, par exemple les prestataires et les éventuels transferts hors de l’Espace économique européen.' },
    },
  ],
}
