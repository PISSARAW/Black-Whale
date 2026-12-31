---
titre: Ajouter un événement
etage: 1
couvre:
  - data/events/**
  - data/chapters/**
  - packages/canon-engine/**
depend-de: [01-le-canon, 02-le-temps]
revu-le: 2026-12-31
empreinte: eb1bb54
decisions: []
---

# Ajouter un événement

1. Dans [le journal](../../data/events/events.json), ajouter une entrée au tableau.
   Suivre [eventSchema](../../packages/contracts/src/schemas.ts) pour l’identifiant public,
   le titre, le titre du chapitre, son numéro, la séquence, `modifiedAt` et les sources.
   Le couple `chapter` et `sequence` doit être libre. Pour une correction de titre, garder
   l’`id` et vérifier les références par titre, y compris `occursAfterTitle`.
2. Pour une heure connue, renseigner `occurredAt` avec `stated` ou `derived` et une heure
   ou un jour. Laisser [l’horloge](../../packages/domain/src/voyage-clock.ts) calculer
   les bornes inconnues. Un retour en arrière garde son chapitre de révélation.
3. Dans [le chapitre](../../data/chapters/chapters.json), rattacher la scène à `timeline`.
   Reporter l’`id` public dans `worldEventId` et vérifier le lieu, les participants et le texte.
4. Si la scène doit produire des présences et participations en base, vérifier
   [les déclarations de scènes](../../packages/canon-compiler/src/scenes/compile.ts)
   et [l’exemple du chapitre 420](../../packages/canon-compiler/src/scenes/chapter-420.ts).
   Un fait éditorial ordinaire ne demande aucune nouvelle transition dans
   [le réducteur](../../packages/canon-engine/src/world/README.md).

[Les chapitres récents](../../packages/canon-compiler/test/recent-chapters.spec.ts) vérifient
la correspondance entre les scènes déclarées et les catalogues. Étendre ce test quand la
nouvelle scène rejoint ces déclarations.

```sh
pnpm canon-lint
pnpm --filter @black-whale/canon-compiler test recent-chapters voyage-chronology
pnpm --filter @black-whale/canon-engine test flashback
```
