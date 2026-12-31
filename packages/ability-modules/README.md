---
titre: ability-modules
etage: 2
couvre:
  - packages/ability-modules/**
depend-de: [04-le-nen, 11-les-donnees]
revu-le: 2026-12-31
empreinte: 9eea243
decisions: [adr-001, adr-006]
---

# Modules de Hatsu

**Promet** de définir les actions, conditions, coûts et effets d’une capacité déclarée au catalogue.
**Refuse** de choisir son propriétaire au moment du rendu ou d’exécuter ici des effets DOM et WebGL.
**Entrée publique** — [Registre des modules](src/index.ts), notamment `abilityModules`.
**Carte** — [Le Nen](../../docs/carte/04-le-nen.md).

## Quelle couche modifier

[Le catalogue](../../data/abilities/abilities.json) porte l’identifiant, le nom et le propriétaire.
[Le module Bungee Gum](src/bungee-gum/module.ts) illustre la définition des conditions,
des actions et des effets avec [le SDK](../ability-sdk/src/define.ts).
Le bloc `site` donne au compilateur le geste, la règle, le coût et la présentation attendus.
Le code qui dessine ce geste reste dans l’application.

[La compilation des profils](../canon-compiler/src/hatsu/profiles.ts) suit l’ordre du catalogue.
Elle contrôle la concordance du nom et du propriétaire ainsi que l’unicité de `kind`.
Une modification du module peut aussi changer les manifestes, les présentations ou
les contrats d’arène. [La commande de génération](../canon-compiler/src/cli/compile-hatsu.ts)
traite ces sorties ensemble.

## Invariants vérifiables

- Les conditions doivent être les mêmes à la préparation et à l’exécution.
  Voir [Bungee Gum](test/bungee-gum.spec.ts), « uses the same conditions to plan and execute an activation ».
- Une action proposée doit avoir une provenance ou un refus explicite.
  [Les roues d’action](test/action-wheels.spec.ts) vérifient « gives every use a provenance or a stated refusal ».
- Door de Voconte conserve les trois gestes représentés, relier, franchir et refermer.
  Le cas « keeps Door limited to its three supported lifecycle actions » évite
  d’inventer une quatrième action pour relever la médiane des autres modules.

## Modifier un module

Suivre [Ajouter un Hatsu](../../docs/geste/un-hatsu.md) pour le registre, les traductions
et les contrôles du rendu. Après une modification de règle, lancer les deux vérifications.

```sh
pnpm --filter @black-whale/ability-modules test
pnpm --filter @black-whale/canon-compiler check:hatsu:dev
```
