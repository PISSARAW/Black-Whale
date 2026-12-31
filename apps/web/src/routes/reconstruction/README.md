---
titre: Reconstruction du voyage
etage: 2
couvre:
  - apps/web/src/routes/reconstruction/**
depend-de: [07-les-modes, 08-le-spoiler]
revu-le: 2026-12-31
empreinte: 8b5fff6
decisions: [adr-006]
---

# Reconstruction du voyage

[Les modes](../../../../../docs/carte/07-les-modes.md) · [Le spoiler](../../../../../docs/carte/08-le-spoiler.md)

**Entrée** — [Le chargement principal](+page.server.ts) sélectionne les scènes à bord avec un ordre narratif, puis rassemble les présences, lieux, personnages et sources visibles. [Le lecteur](playback.ts) prépare les identités et la chronologie à partir de ces données.

**Limite** — Une présence visible peut avoir une fin encore inconnue du lecteur. [La projection serveur](../../lib/reconstruction/serverProjection.ts) masque alors la borne finale tout en conservant la présence. Une comparaison locale ne modifie aucun fait du récit.

## Où intervenir

- Pour la liste des capacités et des corps disponibles dans la version 3, ouvrir [son chargement](v3/+page.server.ts). Chaque catalogue est filtré selon le lecteur.
- Pour une vue subjective, [la requête de perspective](perspective/+server.ts) attend un observateur et un événement. Une limite fournie dans l’URL peut uniquement restreindre le choix enregistré dans le cookie.

## Vérifier

[Les tests de projection](../../lib/reconstruction/serverProjection.test.ts) couvrent les dates de fin et citations futures. [Les tests de perspective](../../lib/reconstruction/perspectiveEndpoint.test.ts) croisent paramètres et cookies. [Le parcours film](../../../../../tests/reconstruction-film.spec.ts) distingue le récit des déplacements locaux.

`pnpm test:e2e tests/reconstruction-film.spec.ts tests/reconstruction-navigation.spec.ts`
