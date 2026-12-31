---
titre: Chasse et contrats partagés
etage: 2
couvre:
  - apps/web/src/routes/hunt/**
depend-de: [07-les-modes, 05-la-visite]
revu-le: 2026-12-31
empreinte: d4500a6
decisions: [adr-006]
---

# Chasse et contrats partagés

[Les modes](../../../../../docs/carte/07-les-modes.md)

**Entrée** — [La page](+page.svelte) compose la préparation, l’exploration et le duel. [L’éditeur](editor/+page.svelte) construit le contrat à partager.

**Limite** — Le contrat fixe les terrains et les objectifs. Le moteur de chasse décide du contact et du résultat. La vue 3D fournit le déplacement et la direction du regard.

## Où intervenir

- [HuntSession](HuntSession.svelte.ts) prépare les terrains, le graphe de navigation et l’état du contrat. Vérifier ces données lors d’un changement d’appartement.
- [HuntPlay](HuntPlay.svelte.ts) raccorde les commandes, les points de reprise et le son à la session. Libérer ces ressources en quittant la route.
- [HuntScene](../../lib/components/hunt/HuntScene.svelte) monte la scène après le briefing. Pendant la transition, une animation de chargement peut aussi posséder un canvas. Cibler la scène de jeu dans les tests de caméra.

## Vérifier

[Les parcours de chasse](../../../../../tests/hunt.spec.ts) vérifient l’équipement choisi, le partage depuis l’éditeur et le passage dans l’appartement de Tubeppa. Ce dernier parcours utilise un clavier.

`pnpm test:e2e tests/hunt.spec.ts`
