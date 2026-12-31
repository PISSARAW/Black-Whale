---
titre: Arena et duels en ligne
etage: 2
couvre:
  - apps/web/src/routes/arena/**
depend-de: [07-les-modes]
revu-le: 2026-12-31
empreinte: c368091
decisions: [adr-006]
---

# Arena et duels en ligne

[Les modes](../../../../../docs/carte/07-les-modes.md) · [Règles d’Arena](../../lib/arena/README.md)

**Entrée** — [Le chargement](+page.ts) combine les paramètres de la partie et les combattants accessibles au lecteur. Il reconnaît d’abord une étape d’arcade, puis un objectif ou une mission avant de retenir les options libres.

**Limite** — La session affiche l’état du duel. Le [module de match](../../lib/arena/match.ts) décide des conditions de fin. En ligne, la position affichée peut encore comprendre un déplacement prédit.

## Où intervenir

- [ArenaSession](ArenaSession.svelte.ts) relie les réglages, la caméra et les intentions du joueur. [ArenaMatch](ArenaMatch.ts) orchestre la partie, l’enregistrement et la relecture.
- [L’entrée multijoueur](pvp/+page.svelte) crée une invitation. [La réception des commandes](pvp/api/matches/[matchId]/commands/+server.ts) valide la séquence et l’action avant de consulter le registre serveur.

## Vérifier

[Le client de prédiction](../../lib/arena/pvp/rollbackClient.test.ts) doit éliminer les commandes confirmées et ignorer un état ancien. [Le duel à deux joueurs](../../../../../tests/arena.spec.ts) attend la confirmation de la commande avant de comparer les distances.

`pnpm test:e2e tests/arena.spec.ts`
