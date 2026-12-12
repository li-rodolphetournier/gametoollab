import type { ReactNode } from 'react'
import Link from 'next/link'
import { informationHref, informationPages, type InformationPage as PageKey } from '../../tools/information'
import { publisherDetails, readyToIndex } from '../../tools/publisher-details'
import type { SiteLanguage } from '../../tools/site-languages'
import { translate } from '../../tools/translate'
import { contactEmail } from '../../tools/site-identity'

type Details = Awaited<ReturnType<typeof publisherDetails>>

export async function informationMetadata(page: PageKey, language: SiteLanguage) {
  const details = await publisherDetails(language.code)
  return {
    title: translate(language.code, informationPages[page].title, undefined, language.translations),
    alternates: {
      canonical: informationHref(page, language.code),
      languages: { fr: informationHref(page, 'fr'), en: informationHref(page, 'en') },
    },
    robots: !readyToIndex(page, details) || language.id !== undefined ? { index: false, follow: true } : undefined,
  }
}

function DetailsList({ items }: { items: Array<[string, ReactNode]> }) {
  const present = items.filter(([, value]) => value != null && value !== '')
  if (present.length === 0) return null
  return (
    <dl className="information-details">
      {present.map(([label, value]) => (
        <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
      ))}
    </dl>
  )
}

function emailLink() {
  return <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
}

type Copy = (message: string, values?: Record<string, string | number>) => string

function AboutContent({ t }: { details: Details; t: Copy }) {
  return (
    <>
      <p>{t('GamerToolLab rassemble des outils gratuits pour les joueurs : générateurs de noms et de textes, calculateurs, classements et tests dans le navigateur.')}</p>
      <p>{t('Les outils fonctionnent sans compte. Les résultats des calculateurs et des tests dépendent des paramètres renseignés, de l’appareil et du navigateur utilisés.')}</p>
    </>
  )
}

function ContactContent({ details, t }: { details: Details; t: Copy }) {
  return (
    <>
      <p>{t('Une question sur un outil, un bug à signaler ou une proposition de partenariat ? Écris-nous par e-mail.')}</p>
      <DetailsList items={[
        [t('E-mail professionnel'), emailLink()],
        [t('Adresse professionnelle'), details?.publisherAddress],
        [t('Téléphone'), details?.publisherPhone],
      ]} />
      {details?.contactEmail && <p>{t('Pour signaler un problème, indique le nom de l’outil et décris ce que tu as observé.')}</p>}
    </>
  )
}

function LegalContent({ details, t }: { details: Details; t: Copy }) {
  return (
    <>
      <section>
        <h2>{t('Édition du site')}</h2>
        <DetailsList items={[
          [t('Éditeur'), details?.publisherName],
          [t('Statut'), details?.legalForm],
          [t('Adresse professionnelle'), details?.publisherAddress],
          [t('E-mail professionnel'), emailLink()],
          [t('Téléphone'), details?.publisherPhone],
          [t('Responsable de la publication'), details?.publicationDirector],
          [t('Immatriculation'), details?.registration],
        ]} />
      </section>
      <section>
        <h2>{t('Hébergement')}</h2>
        <DetailsList items={[
          [t('Hébergeur'), details?.hostingName],
          [t('Adresse'), details?.hostingAddress],
          [t('Téléphone'), details?.hostingPhone],
        ]} />
      </section>
      <section>
        <h2>{t('Utilisation des outils')}</h2>
        <p>{t('GamerToolLab propose des outils pratiques pour les joueuses et joueurs. Les résultats des calculateurs et des tests dépendent des paramètres renseignés, de l’appareil et du navigateur utilisés.')}</p>
      </section>
    </>
  )
}

function PrivacyContent({ details, t }: { details: Details; t: Copy }) {
  return (
    <>
      <section>
        <h2>{t('Responsable du traitement')}</h2>
        <DetailsList items={[[t('Éditeur'), details?.publisherName], [t('E-mail professionnel'), emailLink()]]} />
      </section>
      <section>
        <h2>{t('Utilisation des outils et stockage local')}</h2>
        <p>{t('Les données que tu saisis dans les outils sont traitées dans ton navigateur. Le sélecteur du prochain jeu y conserve ta liste pour que tu puisses la retrouver plus tard. Tu peux effacer cette liste en supprimant les données du site dans les paramètres du navigateur.')}</p>
      </section>
      <section>
        <h2>{t('Messages envoyés par e-mail')}</h2>
        <p>{t('Si tu nous écris, ton adresse e-mail et ton message sont utilisés pour répondre et assurer le suivi de ta demande. Ce traitement repose sur l’intérêt légitime de l’éditeur à gérer les demandes reçues. Les personnes chargées du suivi et le prestataire de messagerie peuvent accéder à ces informations pour ce service.')}</p>
        {typeof details?.contactRetentionDays === 'number' && <p>{t('Durée maximale de conservation des messages : {days} jours.', { days: details.contactRetentionDays })}</p>}
      </section>
      <section>
        <h2>{t('Journaux techniques')}</h2>
        {details?.logRetentionDays === 0
          ? <p>{t('Aucun journal de requêtes n’est conservé.')}</p>
          : <p>{t('L’hébergeur peut enregistrer des données techniques telles que l’adresse IP, la date et la page demandée. Ces informations peuvent servir au diagnostic et à la sécurité du site, sur la base de l’intérêt légitime de l’éditeur à faire fonctionner le service.')}</p>}
        {typeof details?.logRetentionDays === 'number' && details.logRetentionDays > 0 && (
          <p>{t('Durée maximale de conservation des journaux : {days} jours.', { days: details.logRetentionDays })}</p>
        )}
      </section>
      {details?.privacyDetails && <section><h2>{t('Précisions sur les traitements')}</h2><p className="information-multiline">{details.privacyDetails}</p></section>}
      <section>
        <h2>{t('Tes droits')}</h2>
        <p>{t('Selon le traitement concerné, tu peux demander l’accès à tes données, leur rectification, leur effacement ou la limitation de leur utilisation. Tu peux aussi t’opposer à certains traitements et demander la portabilité lorsque ce droit s’applique.')}</p>
        <p>{t('Tu peux exercer tes droits depuis la page Contact. Tu peux également adresser une réclamation à la CNIL.')}{' '}<a href="https://www.cnil.fr/fr/plaintes">{t('Déposer une plainte auprès de la CNIL')}</a></p>
      </section>
    </>
  )
}

export async function InformationPage({ page, language }: { page: PageKey; language: SiteLanguage }) {
  const details = await publisherDetails(language.code)
  const t: Copy = (message, values) => translate(language.code, message, values, language.translations)
  const Body = { about: AboutContent, legal: LegalContent, privacy: PrivacyContent, contact: ContactContent }[page]

  return (
    <main className="shell tool-page information-page">
      <h1>{t(informationPages[page].title)}</h1>
      {!readyToIndex(page, details) && (
        <p className="information-notice">{t('Aperçu. Les informations officielles seront complétées avant la mise en ligne.')}</p>
      )}
      <div className="panel information-panel">
        <Body details={details} t={t} />
      </div>
      <nav className="information-links" aria-label={t('Informations du site')}>
        {Object.keys(informationPages).filter((key) => key !== page).map((key) => {
          const item = key as PageKey
          return <Link key={item} href={informationHref(item, language.code)}>{t(informationPages[item].title)}</Link>
        })}
      </nav>
    </main>
  )
}
