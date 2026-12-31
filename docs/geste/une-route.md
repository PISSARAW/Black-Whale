---
titre: Ajouter une route web
etage: 1
couvre:
  - apps/web/src/routes/**
  - apps/web/src/hooks.ts
  - apps/web/src/hooks.server.ts
  - apps/web/src/lib/i18n/config.ts
  - apps/web/src/lib/server/httpCache.ts
  - apps/web/src/lib/server/localized-load.ts
  - apps/web/src/lib/server/spoiler.ts
  - apps/web/src/lib/seo/schema.ts
  - tests/navigation-focus.spec.ts
  - tests/spoiler-boundaries.spec.ts
depend-de: [09-la-facade-web, 08-le-spoiler]
revu-le: 2026-12-31
empreinte: b6263ad
decisions: [adr-001, adr-006]
---

# Ajouter une route web

1. Chercher le chemin dans [l’inventaire des routes](../.gen/routes.md). Créer l’entrée dans [les routes publiques](../../apps/web/src/routes/README.md) après avoir vérifié les réécritures de [la navigation partagée](../../apps/web/src/hooks.ts). Les adresses anglaise et française utilisent la même page.
2. Choisir le point d’entrée adapté. Suivre [Arena](../../apps/web/src/routes/arena/+page.ts) pour des paramètres publics, [la stratégie](../../apps/web/src/routes/strategy/+page.server.ts) pour des données privées ou [le formulaire commun](../../apps/web/src/routes/spoiler-limit/+server.ts) pour une requête HTTP indépendante de la vue.
3. Pour une page de détail, vérifier le chapitre autorisé avant la lecture des données annexes comme dans [le chargement d’une enquête](../../apps/web/src/routes/investigation/[caseId]/+page.server.ts). Tester une adresse inconnue, une adresse masquée et le premier chapitre autorisé.
4. Revoir [la politique de cache](../../apps/web/src/lib/server/httpCache.ts) et [son application dans le hook](../../apps/web/src/hooks.server.ts). Pour une réponse personnelle, empêcher le stockage partagé. Pour une page publique dépendante du lecteur, contrôler la variation par cookie.
5. Composer la vue à partir des données filtrées. Suivre [le chargement localisé](../../apps/web/src/lib/server/localized-load.ts) pour les libellés, [les schémas](../../apps/web/src/lib/seo/schema.ts) pour les métadonnées et [le plan du site](../../apps/web/src/routes/sitemap.xml/+server.ts) si la page doit être indexée.
6. Couvrir la nouvelle URL en accès direct et après navigation. Vérifier la langue, le focus et les données du HTML initial dans [les parcours de navigation](../../tests/navigation-focus.spec.ts) et [de lecture](../../tests/spoiler-boundaries.spec.ts).
7. Depuis la racine, lancer `pnpm --filter @black-whale/web typecheck` puis `pnpm test:e2e tests/navigation-focus.spec.ts tests/spoiler-boundaries.spec.ts` avec le nouveau parcours. Régénérer les listes avec `pnpm doc:gen` et terminer par `pnpm doc-lint`.
