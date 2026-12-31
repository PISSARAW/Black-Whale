---
titre: Combat Clash
etage: 2
couvre:
  - packages/clash/package.json
  - packages/clash/src/**/*.ts
depend-de: [07-les-modes, 04-le-nen]
revu-le: 2026-12-31
empreinte: 51bfc1d
decisions: [adr-006]
---

# Combat Clash

**Promet** de calculer le combat à partir de l’état, des commandes et des règles du round.
**Refuse** de gérer les invitations ou l’authentification des joueurs.
**Entrée publique** — [Moteur du combat](src/lib/fighting/engine.ts), accessible par les [sous-chemins du paquet](package.json).
**Carte** — [Les modes](../../docs/carte/07-les-modes.md).

`createFight` prépare le duel, `beginFight` l’ouvre et `tickFight` le fait progresser.
Pour les collisions avec le décor, partir de [la simulation d’arène](src/lib/fighting/arenaSimulation.ts).
Pour le rejeu, examiner [l’encodage des commandes](src/lib/fighting/fightReplayInput.ts)
avant de modifier le format transmis aux deux joueurs.

[Le test des entrées en ligne](../../apps/web/src/lib/server/clashPvpInputs.test.ts)
« cannot apply an in-flight round-one action after both players start round two »
vérifie la frontière entre deux rounds.

Lancer `pnpm --filter @black-whale/clash typecheck` et
`pnpm --filter @black-whale/web test clashPvpInputs`.
