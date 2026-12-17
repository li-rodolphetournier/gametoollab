# GamerToolLab

Squelette Next.js et Payload CMS pour le catalogue d’outils sur gamertoollab.com.

## Développement

- Node.js 24 LTS (24.22.3 ou ultérieure dans la branche 24) et PostgreSQL.
- Copier `.env.example` en `.env`. Créer la base et remplacer les valeurs locales si nécessaire. Pour générer un secret, utiliser `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`.
- Exécuter `npm install`, puis `npm run dev`.
- Accueil sur `http://localhost:3000`. L’administration est sur `/admin`.

## État du socle

Les collections utilisateurs et outils définissent les rôles admin et rédacteur.
Les rédacteurs modifient leurs propres brouillons et les admins publient. Les fiches
publiées sont accessibles par l’API sans authentification. La création anonyme
de comptes est bloquée, y compris au premier démarrage. Pour créer le premier administrateur, définir temporairement
`BOOTSTRAP_ADMIN_EMAIL` et `BOOTSTRAP_ADMIN_PASSWORD` dans ton environnement
local, puis exécuter `npm run payload -- run ./src/scripts/bootstrap-admin.ts`.
Utiliser un mot de passe unique de 16 caractères minimum et retirer les deux
variables après l’exécution. La commande refuse de créer un second admin.
Les autres comptes se créent depuis `/admin`.

Avant la production, compléter les invitations et la MFA, le journal
d’audit, le stockage des médias et les migrations PostgreSQL. Vérifier les droits
avec deux comptes rédacteurs et un admin. L’accueil est un premier écran du projet.

## Déploiement cible

Sur Hostinger, importer ce dépôt via le déploiement d’application Node.js avec
la branche `main`, la version compatible de Node.js et le mode serveur Next.js.
Configurer `DATABASE_URI` et `PAYLOAD_SECRET` dans les variables du projet.
Le branchement à un domaine public intervient après validation sur une adresse de test.

## Analyseur SERP et backlinks

L’analyseur est accessible dans le back office à `/admin/seo`, uniquement aux
administrateurs Payload. Il accepte les données importées sans clé. Pour activer
le mode en direct, renseigner `DATAFORSEO_LOGIN` et
`DATAFORSEO_PASSWORD` côté serveur, puis recréer le conteneur web si Docker est utilisé.

Chaque analyse en direct soumet une requête à DataForSEO. Le tableau SERP affiche
les résultats organiques récupérés dans les dix premières positions. Le tableau de
backlinks affiche jusqu’à 100 liens issus de l’index du fournisseur pour le statut
choisi. Le volume de recherche et les scores propriétaires de difficulté ne sont
pas calculés.

## Nouveau générateur d’anagrammes

Le générateur d’anagrammes figure dans la catégorie Texte après l’ajout de sa fiche
Payload. Sur une base déjà créée, exécuter la commande idempotente suivante une fois :

```powershell
docker compose exec -e NODE_ENV=development app npm run payload -- run ./src/scripts/seed-tools.ts
```

## SEO des guides pratiques

Les trois guides français sont définis dans `src/tools/practical-guides.ts`
et reliés à leurs outils. L’index `/guides` et les articles sont dans le
sitemap si « Inclure les outils et catégories publiés » est actif. Les URLs
des outils et les pages anglaises ne changent pas.

Après mise en ligne :

1. Vérifier la redirection 308 du domaine `www.gamertoollab.com` vers
   `gamertoollab.com` sur l’accueil, un outil et une URL avec paramètres.
   Si le proxy renvoie lui-même une erreur ou remplace l’hôte avant Next.js,
   configurer la même redirection côté hébergement, avec chemin et paramètres.
2. Vérifier les réponses 200, les canoniques et les quatre nouvelles entrées
   dans `/sitemap.xml`. Contrôler dans Google Search Console les guides et,
   en priorité, les outils de stockage, de test manette et de création de tier list.
3. Vérifier la propriété canonique et le sitemap dans Bing Webmaster Tools.
   IndexNow est facultatif : ne notifier que les nouvelles URL publiques ou celles
   réellement modifiées, après validation de la clé. Une notification ne garantit
   pas l’indexation.
4. Si GA4 collecte correctement après consentement, configurer dans GTM le
   déclencheur d’événement personnalisé `guide_tool_click` et la balise GA4
   correspondante. Exiger explicitement `analytics_storage` dans les paramètres
   de consentement de la balise, et valider avec GTM Preview et GA4 DebugView.
   Seuls `guide_slug` et `tool_slug` sont transmis au dataLayer, jamais les
   valeurs saisies dans les outils. Ne pas publier cette balise avant validation
   du consentement et du flux GA4 du site.
5. Comparer les impressions et clics par URL dans Search Console après 28 jours,
   puis les clics guide → outil dans GA4 séparément. Ne pas confondre clics et
   utilisations de l’outil.

Tests des liens et de la redirection : `node --test tests/practical-guides.test.mjs`.
