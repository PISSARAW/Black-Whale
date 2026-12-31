---
titre: Les bornes
etage: 1
couvre:
  - eslint.config.js
  - .claude/hooks/enforce-limits.mjs
  - scripts/check-ratchet.test.ts
  - scripts/architecture.ts
  - scripts/doc-lint.ts
  - scripts/doc-stage-pages.ts
depend-de: []
revu-le: 2026-12-31
empreinte: ece8c19
decisions: []
---

# Les règles du code

Une modification doit conserver des responsabilités distinctes et rester simple à lire. Pour la revue SOLID et KISS, identifier la décision qui change, le module qui la possède et le test qui prouve son comportement. Réutiliser un contrat existant quand il exprime déjà le besoin. Une extraction utile isole une décision ou un effet de bord identifiable.

## Contrôles automatiques

| Règle                   | Mesure                                                                                                           |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Taille                  | 500 lignes au maximum par fichier source, commentaires et lignes vides compris.                                  |
| Paramètres              | Trois au maximum par fonction. Un tuple déstructuré de positions fixes ne permet pas de contourner cette limite. |
| Complexité cyclomatique | Dix au maximum par fonction. Extraire une responsabilité cohérente avant de dépasser le seuil.                   |

`eslint.config.js` définit les règles. `scripts/architecture.ts` détermine les sources contrôlées et construit les graphes de dépendances. Les tests de `scripts/check-ratchet.test.ts` vérifient la configuration effective, les lignes brutes, les cycles et les frontières entre applications et paquets. Le périmètre comprend aussi les modules générés du site, les tests et les démos de couverture `cover-0`.

Le contrôle local de `.claude/hooks/enforce-limits.mjs` intervient à l’écriture dans son propre périmètre. Toujours exécuter les vérifications du dépôt avant intégration.

```sh
pnpm lint
pnpm test:ratchet
```

## Entretenir la documentation

La [décision sur la documentation ancrée](../decision/adr-006-la-doc-ancree.md) distingue les cartes, les fiches locales et les listes générées. Lorsqu’un chemin change, corriger la fiche et vérifier le trajet réel avant d’actualiser son empreinte. Les tests techniques et la lecture du contenu sont complémentaires.

```sh
pnpm doc:gen
pnpm doc-lint
```

Pour une campagne de relecture, comparer les chemins de couverture avant et après `pnpm doc-lint --seal`, puis relancer `pnpm doc-lint`. Le mode de mise à jour des empreintes ne réalise pas lui-même la validation. Le [guide de contribution](../../CLAUDE.md) et [l’ADR sur les limites](../decision/adr-002-decoupage-500.md) détaillent le découpage.
