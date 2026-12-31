---
titre: Le canon
etage: 1
couvre:
  - data/**
  - packages/canon-compiler/**
  - packages/database/**
  - packages/database/prisma/**
  - packages/canon-engine/src/world/**
depend-de: [11-les-donnees, 03-l-identite]
revu-le: 2026-12-31
empreinte: 7d48507
decisions: [adr-001, adr-006]
---

# Le canon

> Pour corriger un fait, identifier sa déclaration, sa projection en base et le moment où le lecteur est autorisé à le voir.

## Du catalogue à l’écran

1. [Les données](../../data/README.md) contiennent les faits et leurs références.
   [Le chargeur](../../packages/canon-compiler/src/catalogue.ts) appelle le même validateur que `pnpm canon-lint`.
2. [La publication](../../packages/canon-compiler/src/cli/publish-canon.ts) exécute dans l’ordre
   la chronologie, la carte, les identités, puis les scènes de chapitre.
3. [Le schéma Prisma](../../packages/database/prisma/schema.prisma) conserve les projections.
   Un événement a une clé de stockage et un `sourceId` public. Le titre peut évoluer.
4. [TimelineEngine](../../packages/canon-engine/src/timeline/README.md) interroge Prisma au point demandé.
   [Le réducteur](../../packages/canon-engine/src/world/README.md) travaille ensuite sur des états
   et des transitions en mémoire. Il n’ouvre aucune connexion SQL.

## Frontières et reprise

[Le verrou de publication](../../packages/canon-compiler/src/publication.ts) protège `CANON_REVISION`.
Le marqueur `publishedAt` reste nul pendant la compilation. Chaque passe peut valider ses propres
écritures SQL. Une interruption peut donc laisser des lignes déjà modifiées. La présence
de ces lignes ne prouve pas qu’une révision soit prête.

En cas d’interruption, examiner le marqueur et la passe en échec avant de reprendre la publication.
[Le test de reprise](../../packages/canon-compiler/test/publication.spec.ts)
« keeps the marker unavailable after a partial compilation and permits retry » précise le comportement attendu.

## Par où entrer

- Pour une scène absente, suivre [Ajouter un événement](../geste/un-evenement.md).
- Pour un fait visible trop tôt, vérifier [l’ordre de révélation](02-le-temps.md)
  et [le filtre du lecteur](08-le-spoiler.md).
- Pour une colonne absente, vérifier [l’historique SQL](../../packages/database/prisma/migrations/README.md).
  Un changement de schéma relève de [la migration](../geste/une-migration.md).

## Vérifier

```sh
pnpm canon-lint
pnpm --filter @black-whale/canon-compiler test publication recent-chapters
pnpm --filter @black-whale/canon-engine test world-engine world-state
```
