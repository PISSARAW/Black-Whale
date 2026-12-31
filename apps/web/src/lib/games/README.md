---
titre: Bibliothèque et progression des joueurs
etage: 2
couvre:
  - apps/web/src/lib/games/*.ts
  - apps/web/src/lib/games/*.svelte
  - apps/web/src/lib/games/server/*.ts
depend-de: [07-les-modes]
revu-le: 2026-12-31
empreinte: 97e44d7
decisions: [adr-006]
---

# Bibliothèque et progression des joueurs

`createClub` dans `client.svelte.ts` coordonne le compte et les échanges avec le
serveur. Pour une progression qui diffère entre deux appareils, commencer par
`sync.ts` et comparer les révisions avant de choisir le sens du transfert.

## Qui possède la sauvegarde

Une partie active possède son état en mémoire. Elle peut envoyer ses progrès.
La restauration distante intervient depuis le lanceur pour éviter de remplacer
une partie en cours. Les règles de saison et de gain d’expérience relèvent de
`platform.ts`. La bibliothèque filtre les propositions selon le chapitre lu.

## Vérifier

`platform.test.ts` couvre le changement de saison en UTC et le plafond quotidien.
[server/coalesce.test.ts](server/coalesce.test.ts) empêche deux lectures de visibilité différente de
partager une réponse. `tests/games-community.spec.ts` vérifie les échanges entre
comptes, dont les invitations privées.

[Carte de référence · Les modes](../../../../../docs/carte/07-les-modes.md)
