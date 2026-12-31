---
titre: Pilotage et présentation des combats
etage: 2
couvre:
  - apps/web/src/lib/fighting/*.ts
depend-de: [07-les-modes]
revu-le: 2026-12-31
empreinte: 83ecf1e
decisions: [adr-006]
---

# Pilotage et présentation des combats

`createFightMatchRuntime` dans `fightMatchRuntime.ts` coordonne la partie et la
relecture des commandes. Pour un combattant absent à la sélection, vérifier
`readableRoster.ts` et la limite de lecture avant de modifier le modèle.

## Temps de jeu et image

Le moteur partagé de `packages/clash` fournit le pas de simulation et les règles
de fin de partie. L’affichage doit pouvoir retrouver une pose à partir de la même
image de simulation, même après une pause ou un changement de vitesse.
Une correction visuelle des pieds ou des traînées doit préserver les points de
contact et les moments où la simulation se fige.

## Vérifier

- `fightFootPose.test.ts` compare deux rendus de la même pose et l’ancrage du pied.
- `fightMotionTrailScene.test.ts` vérifie l’arrêt des traînées pendant un impact.
- `tests/fighting-replays.spec.ts` rejoue un extrait après rechargement, puis
  retrouve le duel suspendu. Un import incompatible doit laisser la partie utilisable.

## Guide de combat

Le manuel complet se lit dans cet ordre. Il conserve les choix de conception,
les commandes et les protocoles d’essai détaillés.

1. [Préparation, styles, commandes et carrière](GUIDE-PREPARATION.md)
2. [Modèles partagés et contrats des combattants](GUIDE-COMBATTANTS.md)
3. [Déclenchement des Hatsu et poses de combat](GUIDE-TECHNIQUES.md)
4. [Mouvement, règles du duel et entraînement](GUIDE-DUEL.md)
5. [Scènes cachées, relectures et cinématiques](GUIDE-SCENES.md)

[Carte de référence · Les modes](../../../../../docs/carte/07-les-modes.md)
