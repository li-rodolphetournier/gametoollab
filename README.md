# GameToolLab

Squelette Next.js et Payload CMS pour le catalogue d'outils sur gametoollab.com.

## D�veloppement

- Node.js 24 LTS (24.22.3 ou ult�rieure dans la branche 24) et PostgreSQL.
- Copier `.env.example` en `.env`. Cr�er la base et remplacer les valeurs locales si n�cessaire. Pour g�n�rer un secret, utiliser `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`.
- Ex�cuter `npm install`, puis `npm run dev`.
- Accueil sur `http://localhost:3000`. L'administration est sur `/admin`.

## �tat du socle

Les collections utilisateurs et outils d�finissent les r�les admin et r�dacteur.
Les r�dacteurs modifient leurs propres brouillons et les admins publient. Les fiches
publi�es sont accessibles par l'API sans authentification. La cr�ation anonyme
de comptes est bloqu�e, y compris au premier d�marrage. Pour cr�er le premier administrateur, d�finir temporairement
`BOOTSTRAP_ADMIN_EMAIL` et `BOOTSTRAP_ADMIN_PASSWORD` dans ton environnement
local, puis ex�cuter `npm run payload -- run ./src/scripts/bootstrap-admin.ts`.
Utiliser un mot de passe unique de 16 caract�res minimum et retirer les deux
variables apr�s l'ex�cution. La commande refuse de cr�er un second admin.
Les autres comptes se cr�ent depuis `/admin`.

Avant la production, compl�ter les invitations et la MFA, le journal
d'audit, le stockage des m�dias et les migrations PostgreSQL. V�rifier les droits
avec deux comptes r�dacteurs et un admin. L'accueil est un premier �cran du projet.

## D�ploiement cible

Sur Hostinger, importer ce d�p�t via le d�ploiement d'application Node.js avec
la branche `main`, la version compatible de Node.js et le mode serveur Next.js.
Configurer `DATABASE_URI` et `PAYLOAD_SECRET` dans les variables du projet.
Le branchement � un domaine public intervient apr�s validation sur une adresse de test.

## Analyseur SERP et backlinks

L'analyseur est accessible dans le back office � `/admin/seo`, uniquement aux
administrateurs Payload. Il accepte les donn�es import�es sans cl�. Pour activer
le mode en direct, renseigner `DATAFORSEO_LOGIN` et
`DATAFORSEO_PASSWORD` c�t� serveur, puis recr�er le conteneur web si Docker est utilis�.

Chaque analyse en direct soumet une requ�te � DataForSEO. Le tableau SERP affiche
les r�sultats organiques r�cup�r�s dans les dix premi�res positions. Le tableau de
backlinks affiche jusqu'� 100 liens issus de l'index du fournisseur pour le statut
choisi. Le volume de recherche et les scores propri�taires de difficult� ne sont
pas calcul�s.
