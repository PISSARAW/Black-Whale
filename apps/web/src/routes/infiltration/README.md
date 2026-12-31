---
titre: Infiltration et reprise de mission
etage: 2
couvre:
  - apps/web/src/routes/infiltration/**
depend-de: [07-les-modes]
revu-le: 2026-12-31
empreinte: aa7e167
decisions: [adr-006]
---

# Infiltration et reprise de mission

[Les modes](../../../../../docs/carte/07-les-modes.md)

**Entrée** — [La page](+page.svelte) affiche la mission, le contrôle de couverture et le bilan à partir d’une [session](InfiltrationSession.svelte.ts). Au montage, la session recherche d’abord un retour d’Arena avant de proposer une sauvegarde ordinaire.

**Limite** — Le terrain et le graphe viennent des outils de chasse. [La boucle d’infiltration](../../lib/infiltration/loop.ts) décide de la progression des gardes et de l’alerte. Le passage par Arena ne doit jamais écraser une mission distincte avec une ancienne sauvegarde.

## Où intervenir

- Pour l’issue d’une extraction disputée, suivre [la transition vers Arena](../../lib/infiltration/arenaBridge.ts). Le résultat du duel et la mission reprise doivent correspondre.
- Pour une reprise après fermeture, suivre [le format de sauvegarde](../../lib/infiltration/persistence.ts). Le démontage annule la boucle d’image, l’enregistrement périodique et les écouteurs installés au montage.

## Vérifier

[Les tests de transition](../../lib/infiltration/arenaBridge.test.ts) distinguent extraction réussie et identification. [Le parcours complet](../../../../../tests/infiltration.spec.ts) reprend la mission sur place et contrôle l’accès aux commandes en paysage.

`pnpm test:e2e tests/infiltration.spec.ts`
