---
titre: Le nen
etage: 1
couvre:
  - packages/ability-sdk/**
  - packages/ability-modules/**
  - packages/nen-engine/**
  - apps/web/src/lib/nen/**
  - apps/web/src/lib/tour/cast/**
depend-de: [11-les-donnees]
revu-le: 2026-12-31
empreinte: 065b440
decisions: [adr-001, adr-006]
---

# Le Nen

> Pour comprendre une capacité, séparer sa déclaration, les décisions prises à l’exécution et la restitution propre à chaque mode.

## Du catalogue à l’action

1. [Le catalogue](../../data/abilities/abilities.json) donne l’identité de la capacité,
   son propriétaire, sa catégorie et ses sources.
2. [Le SDK](../../packages/ability-sdk/src/define.ts) assemble les conditions, effets
   et actions. [Le registre des modules](../../packages/ability-modules/README.md)
   réunit les implémentations et les indications de présentation.
3. [Le compilateur](../../packages/canon-compiler/src/cli/compile-hatsu.ts)
   génère ensemble les profils, les manifestes d’interaction, les présentations et les contrats d’arène.
   [Le registre web](../../apps/web/src/lib/nen/hatsuRegistry.ts) associe au `kind`
   l’impact de l’action sur la page et sa signature visuelle.
4. Pour une requête adressée au moteur, [NenRuntime](../../packages/nen-engine/src/runtime.ts)
   valide l’entrée et orchestre l’exécution. [NenEngine](../../packages/nen-engine/src/engine.ts)
   gère les capacités du moteur et les actions de base.
5. Dans la visite, [castInTour](../../apps/web/src/lib/tour/techniques/cast.ts)
   traite le geste dans la scène. [TourReport](../../apps/web/src/lib/tour/cast/report.ts)
   décrit le résultat qui permet de choisir [le son](../../apps/web/src/lib/tour/reportSound.ts).

## Frontières et pièges

Pour une action refusée à tort, vérifier les conditions du module et le contexte transmis.
Pour un effet sonore erroné, vérifier le rapport réellement émis. Un bouton activé
ne garantit ni la réussite de la technique ni le nombre d’impacts.
Corriger le fichier généré seul ferait perdre la modification au prochain passage du compilateur.

[Le test du registre](../../apps/web/src/lib/nen/hatsuRegistry.test.ts)
« requires a non-visual functional site impact for every Hatsu » contrôle la présence
d’une action effective. [La recette](../geste/un-hatsu.md) détaille les autres contrôles.

## Vérifier

```sh
pnpm --filter @black-whale/ability-modules test
pnpm --filter @black-whale/nen-engine test
pnpm --filter @black-whale/canon-compiler check:hatsu:dev
pnpm --filter @black-whale/web test hatsuRegistry
```
