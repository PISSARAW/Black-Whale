---
titre: Réduction de l’état du monde
etage: 2
couvre:
  - packages/canon-engine/src/world/*.ts
depend-de: [01-le-canon, 02-le-temps]
revu-le: 2026-12-31
empreinte: 7a3d619
decisions: [adr-006]
---

# Réduction de l’état du monde

**Promet** d’appliquer des événements typés à un état de branche et de rejouer leur suite.
**Refuse** de lire les chapitres dans Prisma ou d’écrire le catalogue.
**Entrée publique** — [Exports du monde](index.ts).
**Carte** — [Le canon](../../../../docs/carte/01-le-canon.md).

[Le curseur](cursor.ts) attribue un rang global aux faits d’une branche.
[Le réducteur](reducer.ts) applique une transition avec `reduceWorld` ou une suite avec `replayWorld`.
Quand un nouvel effet change réellement les transitions possibles, vérifier son
[type d’événement](events.ts) et son traitement ensemble. Une nouvelle scène
du manga s’ajoute au [journal](../../../../data/events/README.md).

[Les tests du monde](../../test/world-engine.spec.ts) couvrent
« builds a global cursor across chapter-local sequences » et « rejects ambiguous or regressing time ».
