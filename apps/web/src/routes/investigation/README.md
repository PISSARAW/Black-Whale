---
titre: Enquêtes et accès aux dossiers
etage: 2
couvre:
  - apps/web/src/routes/investigation/**
depend-de: [07-les-modes, 08-le-spoiler]
revu-le: 2026-12-31
empreinte: 751d57d
decisions: [adr-006]
---

# Enquêtes et accès aux dossiers

[Les modes](../../../../../docs/carte/07-les-modes.md) · [Le spoiler](../../../../../docs/carte/08-le-spoiler.md)

**Entrée** — [La liste](+page.server.ts) transmet la limite du lecteur. [Le chargement individuel](./[caseId]/+page.server.ts) consulte le [catalogue](../../lib/investigation/catalog.ts) et vérifie le chapitre requis avant de rechercher des informations complémentaires.

**Limite** — Un dossier inconnu et un dossier encore invisible renvoient tous deux `404`. Masquer un lien dans la liste ne suffit pas à protéger une URL partagée.

## Où intervenir

- Pour la visibilité, comparer le chapitre du dossier au profil du lecteur dans `caseVisibleAtChapter`. Vérifier également l’accès sans limite.
- Pour `eleven-seconds`, les états des personnages complètent l’annexe du rapport final. Les verser dans le carnet initial révélerait des indices que le joueur doit découvrir.
- Pour un problème de reprise, isoler la progression par dossier dans [le module de progression](../../lib/investigation/progress.ts).

## Vérifier

[Les tests de chargement](./[caseId]/page.server.test.ts) couvrent le chapitre précédent, le seuil et l’absence de limite. [Les tests de progression](../../lib/investigation/progress.test.ts) contrôlent les anciennes sauvegardes et les données corrompues.

`pnpm --filter @black-whale/web test src/routes/investigation src/lib/investigation/progress.test.ts`
