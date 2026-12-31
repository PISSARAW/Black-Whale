---
titre: Enquêtes et continuité des dossiers
etage: 2
couvre:
  - apps/web/src/lib/investigation/*.ts
  - apps/web/src/lib/investigation/cases/*.ts
depend-de: [07-les-modes]
revu-le: 2026-12-31
empreinte: 228249f
decisions: [adr-006]
---

# Enquêtes et continuité des dossiers

`catalog.ts` retrouve une enquête par son identifiant stable et propose les dossiers
dans l’ordre de publication. Pour ajouter une affaire, relire son contrat dans
`definition.ts` et sa validation dans `validate.ts` avant de la référencer au catalogue.

## Reprendre une enquête

`caseSession.svelte.ts` coordonne l’enquête ouverte. `progress.ts` vérifie la version
de la sauvegarde et complète les anciennes versions prises en charge. `continuity.ts`
décide quelles conclusions des affaires précédentes restent acquises. La présence
d’une sauvegarde ne prouve donc pas que tous les prérequis sont résolus.

## Vérifier

`catalog.test.ts` couvre les identifiants inconnus et la localisation.
`progress.test.ts` distingue sauvegardes récupérables et données corrompues.
`continuity.test.ts` exerce le déverrouillage d’un dossier et les conséquences
d’une résolution antérieure.

[Carte de référence · Les modes](../../../../../docs/carte/07-les-modes.md)
