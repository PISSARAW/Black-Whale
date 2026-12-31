---
titre: Limite de lecture du moteur
etage: 2
couvre:
  - packages/canon-engine/src/spoiler/index.ts
depend-de: [08-le-spoiler, 02-le-temps]
revu-le: 2026-12-31
empreinte: 804662e
decisions: [adr-006]
---

# Limite de lecture du moteur

**Promet** de limiter les faits à ce que le lecteur connaît au chapitre demandé.
**Refuse** d’annoncer la fin d’un état si cette fin appartient à un chapitre futur.
**Entrée publique** — [Filtres du moteur](index.ts).
**Carte** — [Le spoiler](../../../../docs/carte/08-le-spoiler.md).

`filterVisible` travaille sur la première apparition. Pour un intervalle, charger
les chapitres de début et de fin, écarter les débuts futurs avec `filterTemporalRecords`,
puis appliquer `maskFutureEnds`. Une fin inconnue du lecteur laisse l’intervalle ouvert.
Une requête filtrée uniquement sur le début divulguerait encore sa fermeture.

[Le test de masquage](../../test/spoiler.spec.ts)
« should mask the untilEvent if it occurs after maxChapter » vérifie le dernier passage.
