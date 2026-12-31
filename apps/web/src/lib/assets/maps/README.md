---
titre: Dessins des ponts et des intérieurs
etage: 2
couvre:
  - apps/web/src/lib/assets/maps/*.svelte
  - apps/web/src/lib/assets/maps/*.json
  - apps/web/src/lib/assets/maps/local/*.svelte
  - apps/web/src/lib/assets/maps/*.test.ts
depend-de: [06-le-navire]
revu-le: 2026-12-31
empreinte: a5f2016
decisions: [adr-006]
---

# Dessins des ponts et des intérieurs

Pour déplacer une salle, vérifier sa géométrie dans `data/ship/blueprint.json` avant
de modifier le dessin du pont. `tier-1.svelte` et `tier-1.regions.json` illustrent
l’association du dessin et des régions. Les intérieurs détaillés vivent dans [local/](local/).

## De la coupe au plan

La vue d’ensemble présente les ponts. `section.json` décrit la coupe longitudinale.
Un identifiant de région sert à sélectionner une zone du dessin. La correspondance avec
le catalogue relève du [registre](../../map/README.md).

## Vérifier

- `sectionMap.test.ts` distingue les commandes de pont des salles représentées en coupe.
- `deckMaps.test.ts` compare chaque sommet des salles au plan parcouru en 3D.
- `localMaps.test.ts` vérifie aussi la baie et la porte du pont d’observation. Déplacer
  un mur sans sa porte laisserait les deux représentations en désaccord.

[Carte de référence · Le navire](../../../../../../docs/carte/06-le-navire.md)
