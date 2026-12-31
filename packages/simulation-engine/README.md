---
titre: Branches de simulation
etage: 2
couvre:
  - packages/simulation-engine/src/*.ts
  - packages/simulation-engine/test/*.ts
depend-de: [01-le-canon, 07-les-modes]
revu-le: 2026-12-31
empreinte: 51249d0
decisions: [adr-006]
---

# Branches de simulation

**Promet** de créer une branche à partir d’un état du monde puis d’y appliquer les choix du visiteur.
**Refuse** de publier ces choix comme des faits du catalogue.
**Entrée publique** — [SimulationEngine et SimulationStore](src/index.ts).
**Carte** — [Les modes](../../docs/carte/07-les-modes.md).

[Les parseurs](src/input.ts) valident le mode, l’identifiant et l’action reçus.
[Le moteur](src/engine.ts) calcule la transition. [Le stockage](src/store.ts)
reçoit les dépendances de lecture et d’exécution dans `SimulationStorePorts`,
restaure les branches et persiste les étapes. Les décisions automatiques se règlent
dans [la sélection des actions](src/ai.ts).

[Les tests d’entrée](test/store.spec.ts) vérifient « rejects an unknown rule policy ».
[Les déplacements](test/ai.spec.ts) couvrent « does nothing when no valid destination exists ».

Lancer `pnpm --filter @black-whale/simulation-engine test`.
