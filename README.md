# Le sas

Cockpit en ligne : comptes, droits page par page, données partagées en direct.

- Next.js (App Router, TypeScript), hébergé sur Vercel.
- Supabase : connexion, base Postgres, droits appliqués dans la base (RLS), temps réel.
- Aucune clé dans le dépôt. Variables à régler dans Vercel : `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_KEY` (voir `.env.exemple`).

## Dossiers

- `app/`, `composants/`, `lib/` : l'application.
- `moteur/` : les pages et les calculs. `moteur.js` et `logos.js` sont produits par `scripts/porter.py`.
- `supabase/migrations/` : tables, droits, rôles, reprise des données.
- `supabase/functions/equipe/` : création et gestion des comptes, réservée au patron.
- `scripts/test-roles.mjs`, `scripts/test-direct.mjs` : tests des droits et de l'enregistrement.

## Lancer en local

```
npm install
cp .env.exemple .env.local   # puis remplir
npm run dev
```
