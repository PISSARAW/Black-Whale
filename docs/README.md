# Routeur de documentation

Les cartes et les fiches déclarent les chemins qu’elles couvrent. La [décision sur la documentation ancrée](decision/adr-006-la-doc-ancree.md) décrit leur rôle et les contrôles de `pnpm doc-lint`.

## Dossier pour la revue d’architecture

La [cartographie du dépôt au 6 décembre 2026](architecture/README.md) rassemble les flux, les frontières de chaque sous-système, l’index des routes et l’inventaire Git.

## Comment chercher

1. **Tu connais le territoire** → ouvre une [carte](carte/).
2. **Tu touches un dossier** → ouvre son `README.md` (étage 2, colocalisé).
3. **Tu veux une recette** → ouvre un [geste](geste/).
4. **Tu cherches un symbole/route/test** → ouvre un fichier [`.gen`](.gen/).
5. **Tu veux le pourquoi d'une décision** → ouvre un [ADR](decision/).

## Cartes (étage 1)

| Carte                                           | Territoire                                                    | Répond à                                  |
| ----------------------------------------------- | ------------------------------------------------------------- | ----------------------------------------- |
| [01 le canon](carte/01-le-canon.md)             | `data/**`, `canon-*`                                          | Où est déclaré un fait ? Que devient-il ? |
| [02 le temps](carte/02-le-temps.md)             | `domain/temporal.ts`, `canon-engine/timeline`, `tour/hour.ts` | Les trois temps du dépôt                  |
| [03 l'identité](carte/03-l-identite.md)         | `domain/identity.ts`, `lib/identity`                          | Corps, conscience, aura                   |
| [04 le nen](carte/04-le-nen.md)                 | `ability-sdk`, `ability-modules`, `nen-engine`, `lib/nen`     | Le trajet d'un hatsu                      |
| [05 la visite](carte/05-la-visite.md)           | `tour/`, `components/tour/`                                   | Géométrie, rendu, lumière, son            |
| [06 le navire](carte/06-le-navire.md)           | `lib/map`, `routes/ship`                                      | Carte dessinée, projection                |
| [07 les modes](carte/07-les-modes.md)           | `arena`, `hunt`, `infiltration`, etc.                         | Ce que « jouable » veut dire              |
| [08 le spoiler](carte/08-le-spoiler.md)         | `canon-engine/spoiler`, `routes/spoiler-limit`                | Le cap et sa propagation                  |
| [09 la façade web](carte/09-la-facade-web.md)   | `routes/**`, `lib/server`, `lib/i18n`                         | Load, actions, frontière serveur          |
| [10 l'admin](carte/10-l-admin.md)               | `apps/admin/**`                                               | Écritures et session signée               |
| [11 les données](carte/11-les-donnees.md)       | `data/`, `packages/contracts`                                 | Contrat d'un fichier de données           |
| [12 l'exploitation](carte/12-l-exploitation.md) | `infrastructure/`, `.github/workflows`                        | Déployer, restaurer                       |
| [13 les bornes](carte/13-les-bornes.md)         | `eslint.config.js`, `.claude/hooks`                           | Renvoie à `CLAUDE.md` + ADR-002           |

## Geste (recettes)

- [Ajouter un Hatsu](geste/un-hatsu.md)
- [Ajouter une salle](geste/une-salle.md)
- [Ajouter un événement](geste/un-evenement.md)
- [Ajouter un mode jouable](geste/un-mode-jouable.md)
- [Ajouter une route](geste/une-route.md)
- [Ajouter une migration](geste/une-migration.md)

## Décisions et archive

- [Décisions d'architecture](decision/) — ADR-001 à ADR-006
- [Backlogs et audits clos](archive/) — lecture seule

## Contrôles visuels

- [Tour et Clash — comparaison des 40 personnages](comparaisons/tour-clash-40/README.md)

## Généré

Les index générés permettent de retrouver [une route](.gen/routes.md), [un test](.gen/tests.md), [un symbole](.gen/symboles.md) ou [une dépendance](.gen/dependances.md).

## Vérifier

```
pnpm doc:gen      # reconstruire les index
pnpm doc-lint     # contrôler les liens, les chemins et la couverture
pnpm test:ratchet # vérifier les limites et les dépendances
```
