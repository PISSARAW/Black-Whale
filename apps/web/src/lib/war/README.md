---
titre: Lecture de la guerre de succession
etage: 2
couvre:
  - apps/web/src/lib/war/*.ts
  - apps/web/src/lib/war/council/*.ts
depend-de: [02-le-temps]
revu-le: 2026-12-31
empreinte: b0268e8
decisions: [adr-006]
---

# Lecture de la guerre de succession

Ouvrir `pages.ts` pour retrouver le chemin et le texte de présentation d’une vue.
`tabs.ts` définit les vues disponibles. Vérifier la destination avant de proposer
un nouvel accès depuis le récapitulatif.

## Du conseil au dossier d’un prince

Le serveur prépare les personnes et les liens accessibles au chapitre choisi dans
`../server/warPeople.ts`. [council/model.ts](council/model.ts) rassemble ensuite les princes par
maison royale. Le rang de succession reste distinct de l’ordre des maisons.
Conserver aussi la nuance entre décès du corps d’origine et perte des droits.

## Vérifier

`pages.test.ts` écarte les chemins d’analyse inexistants.
[council/model.test.ts](council/model.test.ts) vérifie l’ordre des quatorze princes, l’unicité des liens
politiques et le filtrage des renseignements avant leur arrivée dans le navigateur.

[Carte de référence · Le temps](../../../../../docs/carte/02-le-temps.md)
