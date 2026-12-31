---
titre: Catalogue et lecture des films
etage: 2
couvre:
  - apps/web/src/lib/cinema/*.ts
  - apps/web/src/lib/cinema/*.svelte
depend-de: [09-la-facade-web]
revu-le: 2026-12-31
empreinte: 7e4ec61
decisions: [adr-006]
---

# Catalogue et lecture des films

Pour comprendre pourquoi un film est absent du catalogue, commencer par
`filmIsReadable` dans `catalog.ts`. La limite du lecteur s’applique avant de proposer
une projection ou un lien vers une autre œuvre.

## Édition et lecture

`published.server.ts` associe les éditions aux publications. `source.server.ts` prépare
la fiche de sources de l’édition demandée. Un projet annoncé peut avoir une fiche alors
qu’aucune vidéo n’est encore lisible. Distinguer aussi l’extrait du montage publié.

`session.svelte.ts` partage l’état de la séance entre les composants. La séance peut
changer la présentation du lecteur sans accorder l’accès à une édition masquée.

## Vérifier

`catalog.server.test.ts` couvre la fin de Meteor City sous le seuil du chapitre 397.
`source.server.test.ts` distingue bande-annonce et film, et rejette les éditions cachées
ou indisponibles.

[Carte de référence · La façade web](../../../../../docs/carte/09-la-facade-web.md)
