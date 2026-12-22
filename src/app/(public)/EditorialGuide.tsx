import Link from 'next/link'
import type { ReactNode } from 'react'
import { toolCatalog, type ToolSlug } from '../../tools/catalog'
import { toolHref } from '../../tools/routes'
import './editorial-guide.css'

type Lang = 'fr' | 'en'

function Guide({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="editorial-guide" aria-labelledby="editorial-guide-title">
      <h2 id="editorial-guide-title">{title}</h2>
      {children}
    </section>
  )
}

export function ToolEditorialGuide({ slug, language }: { slug: ToolSlug; language: string }) {
  if (slug === 'generateur-bio-discord' && language === 'fr') {
    return <Guide title="Trois exemples de bios Discord à personnaliser">
      <dl>
        <div><dt>Détente</dt><dd>Coop sans prise de tête 🎮 En ce moment : Minecraft. Dispo le week-end.</dd></div>
        <div><dt>Compétitif</dt><dd>Support sur Valorant. Je cherche un duo régulier pour progresser et communiquer en vocal.</dd></div>
        <div><dt>Humour</dt><dd>Une dernière partie ? C’est ce que je dis depuis trois heures. 👾</dd></div>
      </dl>
      <h3>De la bio générée au profil</h3>
      <ol>
        <li>Choisis une ambiance et indique ton jeu ou ton rôle si ça aide les autres à te situer.</li>
        <li>Modifie le résultat dans la zone de texte. Le compteur de l’outil t’aide à rester dans ses 190 caractères. Si la bio est trop longue, retire d’abord les répétitions ou l’emoji.</li>
        <li>Copie la bio, puis sur Discord ouvre les paramètres de ton profil et colle-la dans « À propos de moi ». Relis-la avant d’enregistrer.</li>
      </ol>
      <p>Évite toute info personnelle que tu ne voudrais pas afficher publiquement. Une activité, un jeu ou ton rôle préféré suffisent.</p>
    </Guide>
  }

  if (slug === 'generateur-nom-clan' && language === 'fr') {
    return <Guide title="Choisir un nom de clan et un tag qui vont ensemble">
      <p>Le nom donne une identité au groupe. Le tag doit surtout être lisible dans un tableau de scores ou rapide à dire en vocal. Voici trois exemples inventés :</p>
      <dl>
        <div><dt>Compétitif</dt><dd>Point Zéro · PZ</dd></div>
        <div><dt>Guilde fantasy</dt><dd>Veilleurs de Brume · VDB</dd></div>
        <div><dt>Équipage pirate</dt><dd>Les Voiles Fendues · LVF</dd></div>
      </dl>
      <h3>Départager deux bonnes propositions</h3>
      <p>Génère six idées dans un style, puis relance avec un mot que ton groupe utilise. Lis le nom à voix haute, vérifie le tag en petites lettres et garde une variante sans accent ni espace pour les jeux qui les refusent.</p>
      <p>Le générateur ne réserve aucun nom et ne vérifie pas sa disponibilité. Vérifie le nom, le tag et la longueur autorisée directement dans ton jeu ou sur ton serveur.</p>
    </Guide>
  }

  if (slug === 'generateur-lorem-ipsum' && language === 'en') {
    return <Guide title="Classic or gaming ipsum: which works for your mockup?">
      <dl>
        <div><dt>Classic lorem ipsum</dt><dd>“Lorem ipsum dolor sit amet, consectetur adipiscing elit.” Use it when you want feedback on spacing and hierarchy without people reading the story.</dd></div>
        <div><dt>Cyberpunk ipsum</dt><dd>“At the night market, neon reflects off chrome implants.” Use a themed sentence to test how a quest log, item card or game menu feels with copy that fits the setting.</dd></div>
      </dl>
      <h3>Check the layout before replacing the copy</h3>
      <ol>
        <li>Generate one paragraph for a card or dialog, or three to check the rhythm of a longer page.</li>
        <li>Copy the result into your layout and check line breaks on desktop and narrow mobile screens. If the real interface uses long words or labels, test those separately.</li>
        <li>Replace the placeholder before publishing. The generator provides layout text, not a translation or final game dialogue.</li>
      </ol>
    </Guide>
  }

  if (slug === 'createur-tier-list' && language === 'en') {
    return <Guide title="Example: rank games for a Friday co-op night">
      <p>Start with the Ways to play template, or add three games you already own. Put the game everyone can join tonight in S, a good backup in A, and the game that needs an update in B. Rank by what suits the group tonight, not by which game is best overall.</p>
      <p><strong>PNG is for sharing:</strong> post an image of your ranking. <strong>JSON is for editing later:</strong> keep a portable file, then reimport it as a new list when you want to make changes. Browser saves are local to that browser.</p>
    </Guide>
  }

  return null
}

export function CategoryEditorialGuide({ section, language, slugs }: { section: string; language: string; slugs: readonly ToolSlug[] }) {
  if (language !== 'fr' && language !== 'en') return null
  const locale: Lang = language
  const link = (slug: ToolSlug, label: string, hash = '') => {
    const tool = toolCatalog.find((item) => item.slug === slug)
    return tool && slugs.includes(slug) ? <Link href={toolHref(tool, locale) + hash}>{label}</Link> : label
  }

  if (section === 'calculateurs' && language === 'fr') {
    return <Guide title="Un jeu de 80 Go : place, temps et budget">
      <p>Exemple fictif : tu veux installer un jeu de 80 Go, avec 120 Go libres, une connexion à 100 Mbit/s et un budget de 40 € pour 25 heures de jeu.</p>
      <ol>
        <li><strong>{link('calculateur-stockage-jeux', 'Place disponible')} :</strong> il reste 40 Go après installation, dont 20 Go si tu mets 20 Go de côté. Le lanceur peut demander de l’espace temporaire en plus.</li>
        <li><strong>{link('calculateur-temps-telechargement', 'Temps estimé')} :</strong> si le téléchargement fait lui aussi 80 Go, compte 1 h 46 min 40 s à débit constant. Taille téléchargée et taille installée ne sont pas forcément identiques.</li>
        <li><strong>{link('cout-par-heure-de-jeu', 'Coût par heure')} :</strong> 40 € pour 25 h, sans DLC ni revente, font 1,60 €/h. Garde la même hypothèse d’heures jouées quand tu compares deux achats.</li>
      </ol>
    </Guide>
  }

  if (section === 'performance') {
    return language === 'fr' ? <Guide title="Réflexes ou sensibilité souris : quel outil ouvrir ?">
      <dl>
        <div><dt>Comparer tes réflexes d’une session à l’autre</dt><dd>Fais le {link('test-de-reflexes', 'test de réflexes')} sur le même écran et avec la même souris. Avec 210, 230, 240, 260 et 310 ms, la médiane vaut 240 ms, même si ton meilleur essai est à 210 ms. Elle donne un meilleur repère quand un essai se passe mal. Ce n’est ni une mesure médicale ni un test de latence matérielle.</dd></div>
        <div><dt>Changer de DPI sans changer la distance pour tourner</dt><dd>Utilise le {link('convertisseur-sensibilite-souris', 'convertisseur de sensibilité')}. Dans le même jeu, si tu doubles de 800 à 1 600 DPI, diviser la sensibilité par deux préserve en principe tes cm/360. Entre deux jeux, leurs échelles diffèrent : sélectionne les deux jeux, puis vérifie la sensation en entraînement. Le zoom peut avoir son propre réglage. {slugs.includes('convertisseur-sensibilite-souris') && <>Notre <Link href="/guides/convertir-sensibilite-cs2-valorant">guide CS2 → Valorant</Link> montre comment vérifier le résultat au stand de tir.</>}</dd></div>
      </dl>
    </Guide> : <Guide title="Pick the right test for what changed">
      <dl>
        <div><dt>Comparing reaction times across sessions</dt><dd>Run the {link('test-de-reflexes', 'reaction time test')} using the same display and input device. If five trials take 210, 230, 240, 260 and 310 ms, your median is 240 ms; the best attempt is 210 ms. Use the median to compare typical attempts. This is not a medical assessment or an input-lag benchmark.</dd></div>
        <div><dt>Keep the same turn distance when you change DPI</dt><dd>Use the {link('convertisseur-sensibilite-souris', 'mouse sensitivity converter')}. In the same game, going from 800 to 1,600 DPI means halving sensitivity to keep the same physical mouse travel for a full turn. When switching games, select both games because their scales differ. Check the result in a practice range; scoped sensitivity may need a separate adjustment.</dd></div>
      </dl>
    </Guide>
  }

  if (section === 'creation' && language === 'fr') {
    return <Guide title="Deux modèles pour lancer un classement">
      <dl>
        <div><dt>Genres de jeux vidéo · 16 cartes illustrées</dt><dd>Classe les genres auxquels tu reviens le plus, puis compare ton classement avec celui d’un ami.</dd></div>
        <div><dt>Façons de jouer · 8 cartes illustrées</dt><dd>Prépare une soirée : compare les façons de jouer qui correspondent au groupe, puis vote si deux cartes restent à égalité.</dd></div>
      </dl>
      <p>Retrouve les deux dans les {link('createur-tier-list', 'modèles illustrés du créateur', '#illustrated-tier-templates')}. Pour un jeu ou un personnage absent, pars d’une liste vide et ajoute tes cartes.</p>
    </Guide>
  }

  if (section === 'decouverte' && language === 'fr') {
    return <Guide title="Passer d’un backlog trop long à trois jeux à lancer">
      <ol>
        <li><strong>Le temps réel dont tu disposes.</strong> Pour 30 minutes, écarte les jeux non installés ou ceux dont le tutoriel prend toute la session.</li>
        <li><strong>Le type de soirée.</strong> Si tu joues en coop, ne garde que les jeux que tout le groupe peut lancer, sur les bonnes plateformes. En solo, choisis si tu veux avancer dans une histoire ou faire une partie courte.</li>
        <li><strong>Le tirage pour départager.</strong> Ajoute seulement les deux ou trois jeux qui conviennent au {link('choisir-son-prochain-jeu', 'sélecteur du prochain jeu')}. Si le résultat ne te donne pas envie, retire ce jeu de la sélection au lieu de multiplier les tirages.</li>
      </ol>
      <p>Exemple : deux amis, 45 minutes et une mise à jour en attente. Écartez le jeu à mettre à jour et tirez au sort entre les deux déjà installés.</p>
    </Guide>
  }

  if (section === 'peripheriques' && language === 'fr') {
    return <Guide title="Diagnostiquer une manette en trois étapes">
      <ol>
        <li><strong>Connexion.</strong> Ouvre le {link('test-manette', 'testeur de manettes')} et appuie sur un bouton après avoir branché la manette. Si rien ne s’affiche, essaie un câble USB de données plutôt qu’un câble de charge uniquement, ou vérifie l’appairage Bluetooth.</li>
        <li><strong>Boutons et gâchettes.</strong> Essaie chaque entrée séparément. Si une gâchette est détectée comme analogique, sa valeur doit évoluer progressivement quand tu appuies, puis revenir au repos.</li>
        <li><strong>Sticks.</strong> Fais un tour complet, relâche, puis observe le retour au centre plusieurs fois. Compare les deux sticks. Un décalage persistant mérite un second essai dans un autre jeu avant de conclure à un problème.</li>
      </ol>
      <p>Un écart au repos ne signifie pas automatiquement une panne : la zone morte, le navigateur et la manette peuvent changer ce que tu observes.</p>
    </Guide>
  }

  return null
}
