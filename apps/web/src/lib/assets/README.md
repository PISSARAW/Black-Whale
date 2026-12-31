---
titre: Ressources graphiques du navire
etage: 2
couvre:
  - apps/web/src/lib/assets/maps/*.svelte
  - apps/web/src/lib/assets/maps/*.json
depend-de: [06-le-navire]
revu-le: 2026-12-31
empreinte: 17fee94
decisions: [adr-006]
---

# Ressources graphiques du navire

La carte de `/ship` s’appuie sur les dessins de [maps](maps/README.md).
Pour changer la silhouette proposée à l’arrivée, ouvrir [maps/black-whale-overview.svelte](maps/black-whale-overview.svelte).
Pour changer ce qui s’ouvre au clic, partir du [registre des plans](../map/README.md).

## Frontière

Le dessin expose des régions. Les personnages visibles et leur position à un chapitre donné
proviennent des données de la page. Les inscrire dans le SVG risquerait de révéler un événement
à un lecteur qui n’a pas encore atteint ce chapitre.

## Vérifier

[maps/sectionMap.test.ts](maps/sectionMap.test.ts) limite la vue d’ensemble à cinq commandes de pont.
[maps/deckMaps.test.ts](maps/deckMaps.test.ts) compare les salles et leurs contours avec le plan de la visite.

[Carte de référence · Le navire](../../../../../docs/carte/06-le-navire.md)
