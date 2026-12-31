---
titre: Recherche et choix de destination
etage: 2
couvre:
  - apps/web/src/lib/search/*.ts
  - apps/web/src/lib/search/*.svelte
depend-de: [09-la-facade-web]
revu-le: 2026-12-31
empreinte: 7c12dee
decisions: [adr-006]
---

# Recherche et choix de destination

Commencer par `SiteSearchState.svelte.ts` si la palette montre un résultat qui
ne correspond plus à la question. `SearchBox.svelte` porte la saisie.
`choice.ts` construit les choix lorsque plusieurs destinations sont possibles.

## Invalider une recherche

Un texte identique peut appeler une réponse différente si le lecteur change de
langue, de pont ou de chapitre. Ne conserver les résultats que dans le contexte
qui les a demandés. Une réponse arrivée après la fermeture de la palette doit
rester sans effet.

La correction de `spelling.ts` tolère une faute dans le nom d’une chambre.
Changer son numéro risquerait en revanche d’envoyer le visiteur chez un autre prince.

## Vérifier

`SiteSearchState.test.ts` couvre les réponses tardives et le changement de pont.
`spelling.test.ts` distingue une lettre inversée d’une substitution de numéro.

[Carte de référence · La façade web](../../../../../docs/carte/09-la-facade-web.md)
