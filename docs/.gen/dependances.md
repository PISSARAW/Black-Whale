<!-- généré par pnpm doc:gen — ne pas éditer -->

# Graphe des dépendances

Nœuds : 33 · Arêtes uniques : 83

## Arêtes

| Source | Cible | Occurrences |
| ------ | ----- | ----------- |
| `lib:arena` | `lib:combat` | 103 |
| `lib:arena` | `lib:fighting` | 38 |
| `lib:arena` | `lib:nen` | 9 |
| `lib:arena` | `lib:tour` | 37 |
| `lib:arena` | `package:@black-whale/nen-engine` | 5 |
| `lib:assets` | `lib:components` | 1 |
| `lib:assets` | `lib:map` | 2 |
| `lib:assets` | `lib:tour` | 6 |
| `lib:audio` | `lib:infiltration` | 1 |
| `lib:audio` | `package:@black-whale/nen-engine` | 4 |
| `lib:cinema` | `lib:components` | 2 |
| `lib:cinema` | `lib:fighting` | 1 |
| `lib:combat` | `lib:arena` | 2 |
| `lib:combat` | `lib:fighting` | 20 |
| `lib:combat` | `lib:tour` | 20 |
| `lib:combat` | `package:@black-whale/nen-engine` | 2 |
| `lib:components` | `lib:cinema` | 1 |
| `lib:components` | `lib:seo` | 2 |
| `lib:components` | `package:@black-whale/domain` | 11 |
| `lib:components` | `package:@black-whale/nen-engine` | 5 |
| `lib:components` | `package:@black-whale/world-model` | 1 |
| `lib:fighting` | `lib:arena` | 2 |
| `lib:fighting` | `lib:components` | 2 |
| `lib:fighting` | `lib:tour` | 87 |
| `lib:fighting` | `package:@black-whale/domain` | 1 |
| `lib:fighting` | `package:@black-whale/nen-engine` | 28 |
| `lib:hunt` | `lib:arena` | 5 |
| `lib:hunt` | `lib:combat` | 1 |
| `lib:hunt` | `lib:nen` | 1 |
| `lib:hunt` | `lib:tour` | 41 |
| `lib:hunt` | `package:@black-whale/ability-modules` | 3 |
| `lib:hunt` | `package:@black-whale/nen-engine` | 3 |
| `lib:infiltration` | `lib:arena` | 5 |
| `lib:infiltration` | `lib:hunt` | 30 |
| `lib:infiltration` | `lib:nen` | 2 |
| `lib:infiltration` | `lib:tour` | 23 |
| `lib:investigation` | `lib:tour` | 8 |
| `lib:nen` | `package:@black-whale/ability-modules` | 1 |
| `lib:nen` | `package:@black-whale/nen-engine` | 12 |
| `lib:reconstruction` | `package:@black-whale/canon-engine` | 1 |
| `lib:reconstruction` | `package:@black-whale/database` | 1 |
| `lib:seo` | `lib:cinema` | 1 |
| `lib:seo` | `lib:components` | 3 |
| `lib:seo` | `lib:i18n` | 7 |
| `lib:seo` | `lib:reading` | 1 |
| `lib:seo` | `lib:server` | 7 |
| `lib:seo` | `lib:tour` | 2 |
| `lib:server` | `lib:i18n` | 6 |
| `lib:server` | `lib:search` | 2 |
| `lib:server` | `lib:seo` | 38 |
| `lib:server` | `package:@black-whale/ability-modules` | 4 |
| `lib:server` | `package:@black-whale/canon-engine` | 12 |
| `lib:server` | `package:@black-whale/contracts` | 1 |
| `lib:server` | `package:@black-whale/database` | 2 |
| `lib:server` | `package:@black-whale/domain` | 4 |
| `lib:server` | `package:@black-whale/nen-engine` | 3 |
| `lib:server` | `package:@black-whale/simulation-engine` | 3 |
| `lib:server` | `package:@black-whale/world-model` | 17 |
| `lib:strategy` | `package:@black-whale/ability-modules` | 1 |
| `lib:strategy` | `package:@black-whale/canon-engine` | 12 |
| `lib:strategy` | `package:@black-whale/simulation-engine` | 6 |
| `lib:tour` | `lib:components` | 2 |
| `lib:tour` | `lib:fighting` | 38 |
| `lib:tour` | `package:@black-whale/ability-modules` | 13 |
| `lib:tour` | `package:@black-whale/domain` | 4 |
| `lib:tour` | `package:@black-whale/nen-engine` | 41 |
| `lib:utils` | `lib:state` | 1 |
| `lib:voyage` | `lib:tour` | 5 |
| `package:@black-whale/ability-modules` | `package:@black-whale/ability-sdk` | 68 |
| `package:@black-whale/ability-modules` | `package:@black-whale/nen-engine` | 2 |
| `package:@black-whale/ability-sdk` | `package:@black-whale/canon-engine` | 3 |
| `package:@black-whale/ability-sdk` | `package:@black-whale/nen-engine` | 6 |
| `package:@black-whale/canon-compiler` | `package:@black-whale/ability-modules` | 1 |
| `package:@black-whale/canon-compiler` | `package:@black-whale/contracts` | 18 |
| `package:@black-whale/canon-compiler` | `package:@black-whale/domain` | 2 |
| `package:@black-whale/canon-compiler` | `package:@black-whale/nen-engine` | 13 |
| `package:@black-whale/canon-engine` | `package:@black-whale/database` | 4 |
| `package:@black-whale/canon-engine` | `package:@black-whale/domain` | 8 |
| `package:@black-whale/nen-engine` | `package:@black-whale/canon-engine` | 2 |
| `package:@black-whale/nen-engine` | `package:@black-whale/domain` | 2 |
| `package:@black-whale/simulation-engine` | `package:@black-whale/canon-engine` | 3 |
| `package:@black-whale/simulation-engine` | `package:@black-whale/database` | 1 |
| `package:@black-whale/world-model` | `package:@black-whale/domain` | 3 |

## Cycles

- `lib:tour` → `lib:fighting` → `lib:tour`
- `lib:components` → `lib:seo` → `lib:components`
- `lib:seo` → `lib:server` → `lib:seo`
- `lib:components` → `lib:seo` → `lib:cinema` → `lib:components`
- `lib:fighting` → `lib:components` → `lib:seo` → `lib:cinema` → `lib:fighting`
- `lib:tour` → `lib:fighting` → `lib:components` → `lib:seo` → `lib:tour`
- `lib:arena` → `lib:combat` → `lib:tour` → `lib:fighting` → `lib:arena`
- `lib:arena` → `lib:combat` → `lib:arena`
