---
titre: Schéma et migrations PostgreSQL
etage: 2
couvre:
  - packages/database/prisma/schema.prisma
  - packages/database/prisma/*.ts
  - packages/database/prisma/migrations/*/migration.sql
depend-de: [01-le-canon, 11-les-donnees, 12-l-exploitation]
revu-le: 2026-12-31
empreinte: bd4cb2f
decisions: [adr-006]
---

# Schéma et migrations PostgreSQL

**Promet** de définir les modèles persistés, les relations et le client Prisma.
**Refuse** de faire de l’amorçage local une migration de production.
**Entrée publique** — [Schéma](schema.prisma) et [client réexporté](../src/index.ts).
**Carte** — [Les données](../../../docs/carte/11-les-donnees.md).

Modifier le schéma et ajouter une [migration](migrations/README.md) pour faire évoluer une table.
[Le script d’amorçage](seed.ts) prépare des données de travail. La publication des
faits canoniques relève du [compilateur](../../canon-compiler/README.md).

[Les commandes du paquet](../package.json) séparent `generate`, qui régénère le client,
de `migrate:check`, qui compare le rejeu SQL au schéma sur une base secondaire jetable.
La [recette de migration](../../../docs/geste/une-migration.md) donne les contrôles à exécuter.
