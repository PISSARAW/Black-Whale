---
titre: Chapitres et ordre de lecture
etage: 2
couvre:
  - data/chapters/chapters.json
depend-de: [01-le-canon, 02-le-temps, 11-les-donnees]
revu-le: 2026-12-31
empreinte: 08d7904
decisions: [adr-006]
---

# Chapitres et ordre de lecture

**Promet** de rattacher les scènes publiées à un chapitre et à leurs participants.
**Refuse** de fixer leur ordre chronologique à partir de la date de publication.
**Entrée publique** — [Catalogue des chapitres](chapters.json).
**Carte** — [Le temps](../../docs/carte/02-le-temps.md).

Dans `timeline`, suivre `worldEventId` jusqu’à l’`id` du [journal](../events/events.json).
Le texte de `event` peut être révisé. Il ne sert pas de clé.
Vérifier ensemble le lieu et les participants avant de corriger un renvoi.

[Le contrôle des chapitres récents](../../packages/canon-compiler/test/recent-chapters.spec.ts)
compare les deux catalogues dans « connects every recent scene to the same event and participants in both catalogues ».

Pour prolonger une scène, suivre [Ajouter un événement](../../docs/geste/un-evenement.md).
