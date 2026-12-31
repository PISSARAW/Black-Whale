---
titre: L'identité
etage: 1
couvre:
  - packages/domain/src/identity.ts
  - packages/canon-engine/src/identity/**
  - apps/web/src/lib/identity/**
  - apps/web/src/lib/server/identity-records.ts
depend-de: []
revu-le: 2026-12-31
empreinte: a3c5d2c
decisions: []
---

# L’identité

> Pour suivre un personnage après une transformation ou un transfert, choisir ce que l’on suit avant de résoudre le lien.

## Du corps à la fiche

1. [Le domaine](../../packages/domain/src/identity.ts) définit les corps et les consciences.
   Un corps peut être vide. Son propriétaire d’origine reste connu si `originalCharacterId` est renseigné.
2. [Le moteur d’identité](../../packages/canon-engine/src/identity/README.md)
   résout l’occupation et l’apparence actives à l’événement choisi.
   `resolveIdentity` part du corps. `findBodyOf` fait le chemin inverse.
3. [Les fiches serveur](../../apps/web/src/lib/server/identity-records.ts) construisent
   les historiques avec `buildBodyRecord` et `buildConsciousnessRecord`.
   La limite de lecture s’applique à la fiche et aux deux bornes de chaque entrée.
4. [Les types de continuité](../../apps/web/src/lib/identity/continuity.ts)
   fixent les données transmises à l’interface et la forme des liens.

## Frontières et pièges

L’identité reconnue par un témoin relève de `perceivedAs`. Une apparence peut masquer
le propriétaire sans modifier la conscience. Pour vérifier un transfert, comparer
l’origine de l’occupant avec celle du corps. En l’absence d’occupant, `isDissonant` reste faux.

[Les tests du moteur](../../packages/canon-engine/test/identity-engine.spec.ts)
distinguent le corps vide du transfert dans « is dissonant when a transferred consciousness occupies the body ».
[Les tests des fiches](../../apps/web/src/lib/server/identity-records.test.ts)
vérifient « reports an interval whose end is past the cap as still open ».
Une fin masquée évite de révéler indirectement la prochaine possession.

## Vérifier

```sh
pnpm --filter @black-whale/canon-engine test identity-engine
pnpm --filter @black-whale/web test identity-records
```
