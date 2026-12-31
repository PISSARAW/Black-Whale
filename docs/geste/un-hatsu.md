---
titre: Ajouter un Hatsu
etage: 1
couvre:
  - packages/ability-modules/**
  - apps/web/src/lib/audio/hatsu/**
  - apps/web/src/lib/tour/reportSound.ts
  - apps/web/src/lib/tour/cast/report.ts
depend-de: [04-le-nen, 05-la-visite]
revu-le: 2026-12-31
empreinte: 3561571
decisions: [adr-006]
---

# Ajouter un Hatsu

## Déclaration et conditions

1. Ajouter la capacité au [catalogue](../../data/abilities/abilities.json).
   Vérifier son identifiant, son propriétaire, sa catégorie, ses sources et sa première
   apparition. Le `moduleKey` doit correspondre au module enregistré.
2. Partir de [Bungee Gum](../../packages/ability-modules/src/bungee-gum/module.ts)
   pour définir les actions, les conditions, les coûts et les effets.
   Donner au bloc `site` un `kind` propre. Exporter le module et l’inscrire dans
   [abilityModules](../../packages/ability-modules/src/index.ts).
3. Tester un geste accepté et son refus. [Le test de Bungee Gum](../../packages/ability-modules/test/bungee-gum.spec.ts)
   vérifie que le même contexte gouverne préparation et exécution.

## Génération et traduction

[La commande](../../packages/canon-compiler/src/cli/compile-hatsu.ts) régénère les profils,
les manifestes, les présentations et les contrats d’arène. Examiner ensemble ces changements.
La seconde invocation affiche les traductions manquantes.

```sh
pnpm canon-lint
pnpm --filter @black-whale/canon-compiler compile:hatsu:dev
pnpm --filter @black-whale/canon-compiler compile:hatsu:dev --skeleton
```

Compléter [le français](../../apps/web/src/lib/i18n/messages/hatsu-fr.ts), puis
les tables d’impact et de signature du [registre](../../apps/web/src/lib/nen/hatsuRegistry.ts).
Le nom du porteur est fourni par le catalogue.

## Si la visite utilise cette capacité

Vérifier le résultat émis dans [TourReport](../../apps/web/src/lib/tour/cast/report.ts).
[playTourReportSound](../../apps/web/src/lib/tour/reportSound.ts) choisit un son fixe dans
`STATIC_SOUND` ou traite les paramètres du rapport, par exemple le nombre d’impacts.
Réutiliser les [sons existants](../../apps/web/src/lib/audio/hatsuSounds.ts).
Un refus et une réussite doivent rester distinguables.

## Vérifier

```sh
pnpm --filter @black-whale/ability-modules test
pnpm --filter @black-whale/canon-compiler test hatsu-registry
pnpm --filter @black-whale/canon-compiler check:hatsu:dev
pnpm --filter @black-whale/web test hatsuRegistry hatsuSound audio/hatsu/signature
```
