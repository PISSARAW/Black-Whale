---
titre: Traversée et exercices de Nen
etage: 2
couvre:
  - apps/web/src/lib/voyage/*.ts
  - apps/web/src/lib/voyage/hatsu/*.ts
depend-de: [05-la-visite]
revu-le: 2026-12-31
empreinte: a30af8a
decisions: [adr-006]
---

# Traversée et exercices de Nen

Pour un décalage entre le navire et la mer, partir de `voyageHull` dans `hull.ts`.
Dans cette coupe, la proue se trouve du côté négatif de l’axe X et la surface
de l’eau à la hauteur zéro. Les dimensions sont adaptées au cadrage de la traversée.

## Viser dans la baie

[hatsu/bayPicking.ts](hatsu/bayPicking.ts) projette les repères depuis la caméra et retrouve la cible
du geste dans le monde 3D. Recalculer cette projection après chaque changement
de point de vue. Le repère dessiné à l’écran peut déjà être périmé.

[hatsu/baySimulation.ts](hatsu/baySimulation.ts) porte l’état et la résolution de l’exercice.
Le fait qu’une cible soit visible ne garantit pas que la commande soit admise.

## Vérifier

[hatsu/bayPicking.test.ts](hatsu/bayPicking.test.ts) contrôle la visée après déplacement, ainsi que l’absence
de cible en pleine eau. [hatsu/bayCommands.test.ts](hatsu/bayCommands.test.ts) rejoue les choix jusqu’à la fin
des actions en attente.

[Carte de référence · La visite](../../../../../docs/carte/05-la-visite.md)
