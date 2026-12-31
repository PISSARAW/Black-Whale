---
titre: Données du canon
etage: 2
couvre:
  - data/**
depend-de: [01-le-canon, 11-les-donnees]
revu-le: 2026-12-31
empreinte: 713340f
decisions: [adr-001, adr-006]
---

# Données du canon

**Promet** de fournir les déclarations éditoriales et les sources des faits publiés.
**Refuse** de prendre une ligne calculée en base pour une preuve du manga.
**Entrée publique** — [Conventions](CONVENTIONS.md) et [registre des schémas](../packages/contracts/src/schemas.ts).
**Carte** — [Les données](../docs/carte/11-les-donnees.md).

## Où corriger un fait

- Une identité et ses alias se règlent dans [le catalogue des personnages](characters/characters.json).
  Conserver le même `id` dans les références, notamment le `ownerId` des [capacités](abilities/abilities.json).
- Pour une scène, distinguer [le journal des événements](events/README.md) et
  [l’ordre de lecture des chapitres](chapters/README.md). Leur lien stable est `worldEventId`.
- Pour une position, vérifier [le lieu](locations/locations.json) puis
  [le plan du navire](ship/README.md). Un pont seul ne décrit pas la pièce où se tient une personne.

## Contrôle avant compilation

[Le validateur](../packages/contracts/src/lint.ts) lit les fichiers inscrits dans `CATALOGUE_FILES`.
Il vérifie les schémas avant de croiser les références. Un nouveau fichier JSON isolé
ne rejoint donc pas automatiquement le catalogue.

Lancer `pnpm canon-lint`. Le [test des références](../packages/contracts/test/canon-lint.spec.ts)
« refuses an ability whose owner is not a character » montre comment reproduire une incohérence.
Selon la modification, suivre [Ajouter un événement](../docs/geste/un-evenement.md),
[Ajouter un Hatsu](../docs/geste/un-hatsu.md) ou [Ajouter une salle](../docs/geste/une-salle.md).
