# Cars For All by Picee

Site de **Cars For All by Picee** (SAS CARSFORALLBYPICEE, SIREN 945 252 849,
9 avenue du Général de Gaulle, 95360 Montmagny) : vente de véhicules à Paris et **exportation**
vers l’Algérie, le Maroc et la Tunisie. Basé sur le projet AMC Automobile.
Bilingue **français / arabe** (RTL), listing public, et **panneau d’administration** pour
ajouter / modifier / supprimer les véhicules.

## Stack

| Couche        | Techno                                                        |
| ------------- | ------------------------------------------------------------ |
| Framework     | **Next.js 16** (App Router, React 19, Server Components/ISR) |
| Langage       | TypeScript                                                   |
| Style         | **Tailwind CSS v4** + Framer Motion + Lucide icons          |
| i18n          | **next-intl** (FR / AR, RTL automatique)                    |
| Base + Auth   | **Supabase** (Postgres, Auth, Storage)                      |
| SEO / IA      | JSON-LD (AutoDealer / Car), sitemap, robots, **llms.txt**, OG dynamique, hreflang |
| Déploiement   | Cloudflare Workers (OpenNext)                                |

## Architecture rapide

```
src/
  app/
    [locale]/            → site public (fr = /, ar = /ar)
      page.tsx           → accueil (hero, véhicules vedettes, atouts, CTA)
      voitures/          → listing + filtres, et /voitures/[slug] (fiche véhicule, SSR + JSON-LD)
      a-propos, contact
      opengraph-image.tsx→ carte sociale générée
    admin/               → back-office (NON indexé, protégé par session)
      login, page (dashboard), cars/new, cars/[id]/edit, actions.ts (server actions)
    sitemap.ts, robots.ts, llms.txt/route.ts, icon.svg
  components/            → Header, Footer, Hero, CarCard, CarFilters, CarGallery, admin/*
  i18n/                  → routing, request, navigation (next-intl)
  lib/                   → supabase clients, cars (data access), site config, format, structured-data
  proxy.ts               → i18n + rafraîchissement session + garde /admin (ex-middleware, Next 16)
messages/fr.json, messages/ar.json
supabase/
  config.toml           → config CLI
  migrations/           → migrations SQL versionnées (tables, RLS, bucket Storage)
```

## Mise en route

### 1. Installer les dépendances

```bash
npm install
```

### 2. Créer le projet Supabase + appliquer les migrations

Le schéma est géré par **migrations versionnées** (dossier
[`supabase/migrations/`](supabase/migrations/)) via la **Supabase CLI** —
chaque changement de base est un fichier SQL horodaté, traçable dans Git, et la
CLI enregistre ce qui a été appliqué dans la table `supabase_migrations.schema_migrations`.

```bash
# 1. Se connecter à la CLI (ouvre le navigateur)
npx supabase login

# 2. Lier le dépôt au projet cloud
npm run db:link        # supabase link --project-ref $SUPABASE_PROJECT_REF

# 3. Appliquer toutes les migrations en attente sur la base distante
npm run db:push        # supabase db push
```

Puis créez le compte administrateur : **Authentication → Users → Add user**
(email + mot de passe). C’est le seul compte capable de gérer les annonces.

> **Alternative sans CLI** : ouvrez **SQL Editor → New query** dans le dashboard
> et exécutez le contenu du dernier fichier de `supabase/migrations/`.

#### Faire évoluer la base plus tard

```bash
npm run db:new add_something     # crée supabase/migrations/<timestamp>_add_something.sql
# … éditez le fichier SQL généré …
npm run db:push                  # applique sur le cloud
npm run db:status                # liste local vs distant (ce qui est appliqué)
```

Astuce : si vous modifiez le schéma directement dans le dashboard,
`npm run db:diff -- nom_du_changement` génère automatiquement la migration
correspondante à partir de l’écart détecté.

### 3. Variables d’environnement

Copiez `.env.local.example` en `.env.local` et renseignez les valeurs
(**Project Settings → API** dans Supabase) :

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=...      # clé anon ou "sb_publishable_..."
NEXT_PUBLIC_SUPABASE_HOSTNAME=xxxx.supabase.co
NEXT_PUBLIC_SITE_URL=https://carsforallbypicee.com
```

> Les écritures admin passent par la **session authentifiée** (les règles RLS
> autorisent déjà l’admin connecté), donc **aucune clé service-role** n’est requise.

> Le site **compile et tourne même sans Supabase** (le listing est simplement vide),
> ce qui permet de prévisualiser le design avant de connecter la base.

### 4. Lancer en local

```bash
npm run dev          # http://localhost:3000
```

- Site public : `/` (FR) et `/ar` (AR)
- Administration : `/admin` → redirige vers `/admin/login`

### 5. À compléter avant la mise en ligne

Les valeurs marquées `TODO(CFA)` dans [`src/lib/site.ts`](src/lib/site.ts) :
téléphone, WhatsApp, e-mail, domaine et réseaux sociaux. Le logo source est
dans [`brand/cfa-logo-sheet.jpg`](brand/cfa-logo-sheet.jpg) ; les versions
détourées sont dans `src/assets/`.

### 6. Personnaliser

Toutes les coordonnées (téléphone, WhatsApp, e-mail, adresse, réseaux) sont
centralisées dans [`src/lib/site.ts`](src/lib/site.ts). Les textes de l’interface
sont dans `messages/fr.json` et `messages/ar.json`.

## Déploiement (Cloudflare)

Le site tourne sur **Cloudflare Workers** via l’adaptateur
[OpenNext](https://opennext.js.org/cloudflare) (`open-next.config.ts`,
`wrangler.jsonc`). L’ancien `next-on-pages` (Cloudflare Pages) ne gère pas
Next 16.

Ressources Cloudflare utilisées :

| Binding                    | Rôle                                                    |
| -------------------------- | ------------------------------------------------------- |
| `NEXT_INC_CACHE_R2_BUCKET` | R2 : pages ISR mises en cache                           |
| `NEXT_TAG_CACHE_D1`        | D1 : invalidations `revalidatePath` / `updateTag`       |
| `IMAGES`                   | Cloudflare Images : optimisation `next/image`           |
| `ASSETS`                   | fichiers statiques (`.open-next/assets`)                |

### Première mise en ligne (une seule fois)

```bash
npx wrangler login
npx wrangler r2 bucket create cars-for-all-opennext-cache
npx wrangler d1 create cars-for-all-tag-cache   # → copiez database_id dans wrangler.jsonc

# Secrets (uniquement ceux utilisés) :
npx wrangler secret put GOOGLE_PLACES_API_KEY
npx wrangler secret put GOOGLE_PLACE_ID
npx wrangler secret put PLATE_API_TOKEN
```

Les variables publiques (`NEXT_PUBLIC_*`) sont dans `vars` de `wrangler.jsonc`
**et** lues depuis `.env.local` au build (elles sont intégrées au bundle).

### Déployer

```bash
npm run preview   # build + test local dans le runtime Workers (http://localhost:8787)
npm run deploy    # build + mise en ligne
```

Ensuite : Workers & Pages → `cars-for-all` → **Settings → Domains & Routes**
pour brancher le domaine, et dans Supabase → Authentication → URL
Configuration, mettez l’URL du site.

Notes :
- Taille du worker ≈ 2,2 MiB gzip (limite plan gratuit : 3 MiB).
- Les photos passent par `next/image` directement depuis Supabase Storage : sur
  Cloudflare l’optimiseur ne peut pas lire une route comme `/img/...` (erreur
  « upstream response is invalid »). `/img/...` reste utilisé pour les liens
  externes (Open Graph, JSON-LD), avec cache via le Cache API.
- L’image Open Graph est un PNG statique (`src/app/[locale]/opengraph-image.png`),
  généré à partir de `brand/opengraph-image.source.tsx`.

## Référencement (SEO + moteurs IA)

- **Métadonnées** par page + `hreflang` FR/AR (balises `alternates`).
- **JSON-LD** : `AutoDealer` (accueil), `Car` + `Offer` (fiche véhicule), `BreadcrumbList`.
- **/sitemap.xml** dynamique (inclut chaque véhicule, avec alternates de langue).
- **/robots.txt** autorise Google et les crawlers IA (GPTBot, ClaudeBot, PerplexityBot…), bloque `/admin`.
- **/llms.txt** : résumé textuel de l’entreprise + inventaire à jour, pensé pour les assistants IA.
- **Open Graph** : image sociale générée dynamiquement.

## Base de données & migrations

Le schéma est suivi par **migrations versionnées** (Supabase CLI). Chaque
changement est un fichier SQL horodaté dans [`supabase/migrations/`](supabase/migrations/),
committé dans Git. La CLI enregistre les migrations appliquées dans la table
`supabase_migrations.schema_migrations` de la base → on sait toujours quel est
l’état exact du schéma.

### Première mise en place (une seule fois)

```bash
npx supabase login                    # authentification (ouvre le navigateur)
npm run db:link                       # lie au projet cloud ($SUPABASE_PROJECT_REF)
npm run db:push                       # applique toutes les migrations en attente
```

Puis créez le compte admin : **Dashboard → Authentication → Users → Add user**.

### Faire évoluer le schéma plus tard

```bash
npm run db:new nom_du_changement      # crée supabase/migrations/<timestamp>_nom_du_changement.sql
#   → éditez le fichier SQL généré
npm run db:push                       # applique sur le cloud
npm run db:status                     # compare local vs distant (migrations appliquées)
```

> Si vous modifiez le schéma dans le dashboard, `npm run db:diff -- nom` génère
> automatiquement la migration à partir de l’écart détecté.

### Scripts base de données

| Script               | Commande CLI                          | Rôle                                            |
| -------------------- | ------------------------------------- | ----------------------------------------------- |
| `npm run db:link`    | `supabase link --project-ref $SUPABASE_PROJECT_REF`       | Lie le dépôt au projet Supabase cloud           |
| `npm run db:new`     | `supabase migration new`              | Crée un nouveau fichier de migration            |
| `npm run db:push`    | `supabase db push`                    | Applique les migrations en attente sur le cloud |
| `npm run db:status`  | `supabase migration list`             | Liste local vs distant (ce qui est appliqué)    |
| `npm run db:diff`    | `supabase db diff -f`                 | Génère une migration depuis l’écart de schéma   |
| `npm run db:pull`    | `supabase db pull`                    | Importe le schéma distant en migration locale   |

> **Alternative sans CLI** : Dashboard → **SQL Editor → New query**, puis exécutez
> le contenu du dernier fichier de `supabase/migrations/`.

## Scripts

```bash
npm run dev        # développement
npm run build      # build de production
npm run start      # serveur de production
npm run lint       # ESLint
npm run typecheck  # vérification TypeScript
npm run preview    # build Cloudflare + test local (runtime Workers)
npm run deploy     # build Cloudflare + mise en ligne
```
# cars-for-all
