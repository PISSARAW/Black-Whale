---
titre: Résolution des échanges de combat
etage: 2
couvre:
  - apps/web/src/lib/combat/*.ts
depend-de: [07-les-modes]
revu-le: 2026-12-31
empreinte: aed1d8b
decisions: [adr-006]
---

# Résolution des échanges de combat

Commencer par `combatReducer` dans `reducer.ts` pour suivre une commande depuis
l’état du duel. Pour un coup qui devrait atteindre sa cible, examiner ensuite
`resolveExchange` dans `resolve.ts`, la portée et la ligne de vue entre les combattants.

## Frontière avec la présentation

La fenêtre d’enchaînement dépend des étapes du mouvement. La durée d’une animation à
l’écran ne peut pas autoriser le coup suivant. `moveChain.ts` porte cette décision.
`clashNen.ts` adapte l’économie du Nen au combat Clash en préservant les règles des autres duels.

## Vérifier

`moveChain.test.ts` exerce une suite admise, une suite interdite et une fenêtre expirée.
`clashNen.test.ts` distingue les effets de Zetsu sur un coup physique et sur les dégâts
reçus, ainsi que la parade d’un coup et la prise.

[Carte de référence · Les modes](../../../../../docs/carte/07-les-modes.md)
