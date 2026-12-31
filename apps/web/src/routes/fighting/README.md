---
titre: Black Whale Clash et navigation entre les écrans
etage: 2
couvre:
  - apps/web/src/routes/fighting/**
depend-de: [07-les-modes]
revu-le: 2026-12-31
empreinte: afe115a
decisions: [adr-006]
---

# Black Whale Clash et navigation entre les écrans

[Les modes](../../../../../docs/carte/07-les-modes.md) · [Interface de combat](../../lib/fighting/README.md)

**Entrée** — [Le layout](+layout.svelte) garde [FightingGame](FightingGame.svelte) monté pendant la préparation. Les pages de menu et de sélection peuvent donc être vides. Les sections autonomes, dont le tournoi et le multijoueur, occupent directement le contenu du layout.

**Limite** — Le choix du combattant reste soumis au catalogue du lecteur. Un changement de limite recrée le jeu pour éviter de conserver une sélection devenue inaccessible. Les règles du combat relèvent du [moteur Clash](../../../../../packages/clash/src/lib/fighting/engine.ts).

## Où intervenir

- Pour une URL de préparation, vérifier [la liste des écrans](../../lib/fighting/fightNavigation.ts) puis [le chargement de l’écran](./[screen]/+page.ts). Un écran inconnu entraîne une réponse `404`.
- Pour la prise en charge du clavier et des manettes, suivre [les contrôles](fightingControls.ts) et [le cycle de vie](fightingLifecycle.ts). Éviter de créer une seconde boucle lors d’un retour à la préparation.

## Vérifier

[Le parcours de préparation](../../../../../tests/fighting-navigation.spec.ts) conserve les combattants et le terrain au retour et au rechargement. Une arrivée directe sur le combat doit permettre de retrouver la préparation.

`pnpm test:e2e tests/fighting-navigation.spec.ts`
