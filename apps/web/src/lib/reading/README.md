---
titre: Références et parcours de lecture
etage: 2
couvre:
  - apps/web/src/lib/reading/*.ts
  - apps/web/src/lib/reading/*.svelte
depend-de: [02-le-temps]
revu-le: 2026-12-31
empreinte: d5ac9ef
decisions: [adr-006]
---

# Références et parcours de lecture

Pour modifier la forme d’une citation, partir de `citation.ts`. Le composant
`Cite.svelte` présente les formats de copie. Pour la formulation d’un fait connu
à un moment du récit, ouvrir `knowledgeFact.ts`.

## Conserver une référence stable

Une référence canonique doit pouvoir circuler sans marqueur de suivi. Les formats
interactifs peuvent ajouter un marqueur avant le fragment de l’adresse pour que le
lien ouvre toujours la bonne section. Compter la copie après confirmation du
navigateur évite de confondre une intention et une copie réellement effectuée.

## Vérifier

`citation-tracking.test.ts` distingue ouverture, choix du format, copie et arrivée.
Il vérifie aussi le refus du presse-papiers. `knowledgeFact.test.ts` contrôle la
formulation du fait complet en français et en anglais.

[Carte de référence · Le temps](../../../../../docs/carte/02-le-temps.md)
