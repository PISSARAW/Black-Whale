---
titre: Journal des événements
etage: 2
couvre:
  - data/events/events.json
depend-de: [01-le-canon, 02-le-temps, 11-les-donnees]
revu-le: 2026-12-31
empreinte: 8bd6c7f
decisions: [adr-006]
---

# Journal des événements

**Promet** de conserver pour chaque fait un identifiant public stable et les indications permettant de le dater.
**Refuse** d’inventer une heure ou de renommer un identifiant lors d’une correction de titre.
**Entrée publique** — [Journal](events.json).
**Carte** — [Le canon](../../docs/carte/01-le-canon.md).

Le couple `chapter` et `sequence` situe la révélation dans la lecture.
Le [compilateur de la chronologie](../../packages/canon-compiler/src/timeline/run.ts)
calcule l’ordre de survenue et les bornes horaires, puis conserve l’identifiant public dans `sourceId`.
Les [conventions](../CONVENTIONS.md) distinguent cette clé du titre affiché.

[Le test du catalogue](../../packages/contracts/test/canon-lint.spec.ts)
« refuses two events in the same place in the story » détecte la réutilisation d’une position.
Suivre [Ajouter un événement](../../docs/geste/un-evenement.md) pour le raccord au chapitre.
