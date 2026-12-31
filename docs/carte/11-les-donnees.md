---
titre: Les données
etage: 1
couvre:
  - data/CONVENTIONS.md
  - packages/contracts/**
  - data/**/*.json
depend-de: [01-le-canon]
revu-le: 2026-12-31
empreinte: 8f3f6c3
decisions: [adr-001, adr-006]
---

# Les données

> Pour diagnostiquer une erreur de catalogue, vérifier d’abord la forme de la déclaration, puis les références entre fichiers.

## Du JSON au catalogue validé

1. [Les conventions](../../data/CONVENTIONS.md) fixent les identifiants publics,
   les sources et la date éditoriale. `modifiedAt` change avec le fait ou sa formulation.
2. [Le registre des schémas](../../packages/contracts/src/schemas.ts) associe chaque
   fichier déclaré dans `CATALOGUE_FILES` à son validateur. Déposer un fichier
   dans le répertoire de données ne suffit pas à le faire lire.
3. [Le validateur du catalogue](../../packages/contracts/src/lint.ts) s’arrête si un schéma
   échoue. Corriger cette première erreur avant d’examiner les références croisées.
4. [Les invariants](../../packages/contracts/src/invariants.ts) contrôlent notamment
   l’unicité des identifiants, les propriétaires et les positions dans le récit.
   [Le chargeur](../../packages/canon-compiler/src/catalogue.ts) refuse un catalogue invalide.

## Où intervenir

- **Personnage.** Conserver le même slug dans [la fiche](../../data/characters/characters.json)
  et les renvois `ownerId` des [capacités](../../data/abilities/abilities.json).
- **Position.** Vérifier [les trajectoires](../../packages/contracts/src/chapter-invariants.ts)
  et [le plan](../../data/ship/README.md). Un pont seul ne suffit pas pour situer une présence.
- **Événement.** [Le journal](../../data/events/README.md) accepte une heure déclarée
  ou déduite. [L’horloge](../../packages/domain/src/voyage-clock.ts) calcule les
  intervalles incertains. Ne jamais saisir `bracketed` dans `occurredAt`.
- **Persistance.** Pour un changement de structure PostgreSQL, suivre
  [la recette de migration](../geste/une-migration.md). La validation éditoriale
  ne compare pas le schéma à l’historique SQL.

## Vérifier

[Les tests de validation](../../packages/contracts/test/canon-lint.spec.ts)
distinguent notamment « refuses two characters with the same id » et
« refuses a passenger standing on a bare deck ».

```sh
pnpm canon-lint
pnpm --filter @black-whale/contracts test
```
