---
titre: Lecture de la chronologie
etage: 2
couvre:
  - packages/canon-engine/src/timeline/*.ts
depend-de: [02-le-temps, 08-le-spoiler]
revu-le: 2026-12-31
empreinte: fd35e4f
decisions: [adr-006]
---

# Lecture de la chronologie

**Promet** de reconstruire les faits accessibles à un point du récit depuis Prisma.
**Refuse** de confondre un numéro de séquence local au chapitre avec une clé d’événement.
**Entrée publique** — [TimelineEngine](index.ts).
**Carte** — [Le temps](../../../../docs/carte/02-le-temps.md).

Pour un lien public, [selectEvent](selection.ts) cherche l’identifiant de base puis
l’identifiant du catalogue dans la liste déjà autorisée. `getWorldState` construit
l’instantané demandé. [La sélection des corps](snapshot.ts) tient compte des apparences
connues du lecteur. `getKernelState` fournit l’état destiné au [réducteur](../world/reducer.ts).

[La sélection](selection.test.ts) vérifie « prefers an exact database id when a source id has the same spelling ».
[La reconstruction](../../test/world-state.spec.ts) vérifie « honours an explicit reveal limit below the target event ».
