---
titre: Personnages présents dans la visite
etage: 2
couvre:
  - apps/web/src/lib/tour/cast/*.ts
depend-de: [05-la-visite]
revu-le: 2026-12-31
empreinte: 42adf07
decisions: [adr-006]
---

# Personnages présents dans la visite

`index.ts` donne accès aux personnages de la visite. Pour une présence inattendue,
commencer par `distribution.ts`. Le lieu vient de l’état du monde au moment choisi,
qui fournit aussi les marqueurs de la carte. Une pièce sans occupant connu reste vide.

## De la pièce au mouvement

`stations.ts` choisit le point de départ à partir de l’identité du personnage.
Le résultat doit rester stable si les données changent d’ordre. `pace.ts` construit
un aller-retour depuis ce poste. Une pièce encombrée peut empêcher le déplacement
sans modifier la présence du personnage.

Pour une technique sans effet sur une personne, vérifier la cible et la famille
admise dans `reach.ts` avant de modifier le rendu.

## Vérifier

`distribution.test.ts` exerce les pièces vides et les rôles inconnus.
`pace.test.ts` vérifie le retour au poste et l’immobilité en l’absence de trajet.
`reach.test.ts` distingue le refus de la technique de l’absence de cible.

[Carte de référence · La visite](../../../../../../docs/carte/05-la-visite.md)
