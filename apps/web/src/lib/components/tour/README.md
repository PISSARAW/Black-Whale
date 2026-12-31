---
titre: Interface et boucle de la visite
etage: 2
couvre:
  - apps/web/src/lib/components/tour/*.svelte
  - apps/web/src/lib/components/tour/*.ts
  - apps/web/src/lib/components/tour/scene/*.ts
depend-de: [05-la-visite]
revu-le: 2026-12-31
empreinte: 5091c50
decisions: [adr-006]
---

# Interface et boucle de la visite

`TourWorkspace.svelte` assemble les outils autour de la visite. Pour un défaut dans
l’image ou dans les entrées, partir du canevas de `TourScene.svelte`. L’interlude de
chargement peut afficher son propre canevas au même moment.

## Du geste à l’image

`sceneGestures.ts` sépare la marche du regard et du zoom à deux doigts.
[scene/frameLoop.ts](scene/frameLoop.ts) ordonne le déplacement, la caméra et le rendu. Lors d’un
changement de pont, la boucle quitte la pièce précédente avant d’en poursuivre
le calcul. La géométrie et les règles de visite se trouvent dans le
[moteur de visite](../../tour/README.md).

Pour un défaut de navigation dans les plans, distinguer la sélection de destination
dans `TourPlanDialog.svelte` du déplacement du dessin dans `TourPlanViewport.svelte`.

## Vérifier

`sceneGestures.test.ts` vérifie qu’un pincement ne déclenche aucune action au relâchement.
[scene/frameLoop.test.ts](scene/frameLoop.test.ts) couvre les transitions et la pause photographique.
[scene/visitor.test.ts](scene/visitor.test.ts) contrôle le déplacement de l’écoute lors d’un saut sans pas.

[Carte de référence · La visite](../../../../../../docs/carte/05-la-visite.md)
