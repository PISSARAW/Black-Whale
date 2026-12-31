---
titre: Historique SQL de Prisma
etage: 2
couvre:
  - packages/database/prisma/migrations/*/migration.sql
  - packages/database/prisma/migrations/migration_lock.toml
depend-de: [11-les-donnees, 12-l-exploitation]
revu-le: 2026-12-31
empreinte: f4b4387
decisions: [adr-006]
---

# Historique SQL de Prisma

**Promet** de reconstruire la structure PostgreSQL en appliquant les migrations dans l’ordre des dossiers.
**Refuse** de réécrire une migration déjà appliquée. Une correction s’ajoute à la suite.
**Entrée publique** — [Historique initial](20260726000000_initial/migration.sql) et [fournisseur de base](migration_lock.toml).
**Carte** — [Les données](../../../../docs/carte/11-les-donnees.md).

Chaque dossier horodaté porte son `migration.sql`. Les fichiers d’accompagnement restent
à la racine. Le [schéma cible](../schema.prisma) permet de contrôler le résultat du rejeu.

La [CI](../../../../.github/workflows/ci.yml) lance `pnpm --filter @black-whale/database migrate:check`
sur une base secondaire jetable. Ce contrôle compare les structures. Pour une reprise de
données, vérifier aussi les valeurs sur une copie de test avant le déploiement.

Suivre [Ajouter une migration](../../../../docs/geste/une-migration.md).
