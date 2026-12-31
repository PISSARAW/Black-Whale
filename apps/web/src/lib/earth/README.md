---
titre: Atlas Hunter Earth
etage: 2
couvre:
  - apps/web/src/lib/earth/*.svelte
  - apps/web/src/lib/earth/*.ts
  - apps/web/src/lib/earth/trails/*.ts
depend-de: [06-le-navire]
revu-le: 2026-12-31
empreinte: 6e0afc8
decisions: [adr-006]
---

# Atlas Hunter Earth

Pour un lieu absent, examiner d’abord `catalogue.server.ts`. Le serveur constitue
l’atlas transmis au lecteur selon sa langue et son chapitre. Les seuils de lecture
sont prudents et peuvent différer de la première apparition d’un lieu.

## Du catalogue à la carte

`Earth.svelte` associe les lieux aux commandes de navigation et aux références.
`viewer.ts` dessine les couches interactives. Si le rendu interactif est indisponible,
`StaticAtlas.svelte` reçoit le même atlas et la sélection courante. Garder les données
éditoriales complètes côté serveur dans les deux cas.

## Vérifier

`tests/hunter-earth.spec.ts` exerce le repli statique, la visite de York Shin en
français et la sortie d’une édition historique. [trails/visits.test.ts](trails/visits.test.ts) protège
le lien vers le chapitre d’origine lors d’un retour sur les lieux.

[Carte de référence · Le navire](../../../../../docs/carte/06-le-navire.md)
