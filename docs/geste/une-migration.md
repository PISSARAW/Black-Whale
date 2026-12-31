---
titre: Ajouter une migration
etage: 1
couvre:
  - packages/database/prisma/migrations/**
  - packages/database/prisma/schema.prisma
depend-de: [11-les-donnees, 12-l-exploitation]
revu-le: 2026-12-31
empreinte: 13463d5
decisions: []
---

# Ajouter une migration

## Préparer une base de développement

Pointer `DATABASE_URL` vers une base PostgreSQL locale réservée au développement.
Réserver une seconde base jetable à `SHADOW_DATABASE_URL`. Le contrôle de l’historique
y rejoue les migrations et peut en effacer le contenu. Ne jamais employer une base partagée.

## Écrire et relire le SQL

1. Modifier [le schéma](../../packages/database/prisma/schema.prisma).
   Depuis la racine, remplacer `nom_du_changement` par un nom décrivant la modification.
2. Générer la migration en attente, puis lire le nouveau `migration.sql` dans
   [l’historique](../../packages/database/prisma/migrations/README.md).

```sh
pnpm --filter @black-whale/database exec prisma migrate dev --schema=prisma/schema.prisma --name nom_du_changement --create-only
```

Vérifier les suppressions, les colonnes obligatoires, les valeurs existantes et les index.
Si une version précédente de l’application reste active pendant le déploiement,
prévoir une évolution compatible avec ses lectures. Conserver intactes les migrations déjà appliquées.

## Contrôler le résultat

Appliquer le SQL relu à la base de développement. Vérifier les lignes concernées
avant et après la migration quand elle transforme des données.

```sh
pnpm --filter @black-whale/database exec prisma migrate dev --schema=prisma/schema.prisma
pnpm --filter @black-whale/database generate
pnpm --filter @black-whale/database migrate:check
```

[La CI](../../.github/workflows/ci.yml) compare le résultat du rejeu SQL au schéma.
Le contrôle attend une différence vide. Pour tester une installation neuve,
utiliser `pnpm --filter @black-whale/database migrate:deploy` avec une base vierge jetable.
La commande `db:push` seule ne produit aucun historique à déployer.
