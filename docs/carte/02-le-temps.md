---
titre: Le temps
etage: 1
couvre:
  - packages/domain/src/temporal.ts
  - packages/domain/src/ordering.ts
  - packages/canon-engine/src/timeline/**
  - apps/web/src/lib/tour/hour.ts
depend-de: []
revu-le: 2026-12-31
empreinte: 6f589fe
decisions: []
---

# Le temps

> Le chapitre indique ce que le lecteur connaît. Le rang situe le fait dans l’histoire. L’heure de bord précise ce que la visite peut montrer.

## Du récit à la lumière du navire

1. [La déclaration d’un événement](../../data/events/README.md) distingue le couple
   `chapter` et `sequence` de la date racontée. [Le domaine](../../packages/domain/src/temporal.ts)
   décrit le chapitre, l’événement et ses participants.
2. [L’horloge du voyage](../../packages/domain/src/voyage-clock.ts) ordonne les faits
   puis encadre les dates inconnues. [La compilation](../../packages/canon-compiler/src/timeline/run.ts)
   écrit les rangs et la provenance des heures.
3. [Le comparateur](../../packages/domain/src/ordering.ts) départage les faits datés par leur
   `ordinal`. Un fait placé précède un fait sans rang. L’ordre de publication départage
   les égalités, ce qui garde la comparaison transitive.
4. [La chronologie](../../packages/canon-engine/src/timeline/README.md) reconstruit le point demandé.
   [Le curseur](../../packages/canon-engine/src/world/cursor.ts) porte également la branche.
   La séquence locale se répète d’un chapitre au suivant.
5. [L’heure de visite](../../apps/web/src/lib/tour/hour.ts) lit les colonnes compilées.
   `shipHourOf` conserve le libellé et la provenance. Une fourchette ou un jour sans
   heure précise donne `hours: null`. Le ciel garde alors son état de référence.

## Frontières et pièges

Un retour en arrière peut se situer avant un événement déjà lu tout en restant invisible.
Vérifier la révélation par chapitre séparément de l’ordre de survenue.
Pour une présence, `isActiveAt` inclut le début de l’intervalle et exclut sa fin
lorsqu’elle est connue du lecteur. Une fin non révélée doit rester ouverte.

[Le test d’ordre](../../packages/domain/test/ordering.spec.ts)
« keeps mixed flashback and legacy comparisons transitive » protège le tri.
[Le test de la visite](../../apps/web/src/lib/tour/hour.test.ts)
« invents no hour for a bracketed event » protège l’éclairage.

## Vérifier

```sh
pnpm --filter @black-whale/domain test ordering voyage-clock
pnpm --filter @black-whale/canon-engine test flashback timeline
pnpm --filter @black-whale/web test tour/hour
```
