# Black-Whale — règles de code

Ces trois normes s'appliquent à **tout code applicatif** (`apps/*/src/**`, `packages/*/src/**`)
et sont des `error` ESLint, pas des préférences. Elles valent pour l'agent principal comme
pour chaque sous-agent.

**Le routeur de documentation est `docs/README.md`.** Avant d'ouvrir un dossier inconnu,
lis le routeur puis la fiche `README.md` du dossier visé. ADR-006 décrit la structure.

Elles ne dépendent pas de la lecture de ce fichier : un hook `PreToolUse`
(`.claude/hooks/enforce-limits.mjs`, câblé dans `.claude/settings.json`) **refuse** toute
écriture qui ferait grossir un fichier applicatif déjà à la borne, quel que soit l'agent.
Raccourcir un fichier hors-borne passe toujours — c'est le comportement recherché.

## 1. Les trois bornes

| Borne                                       | Règle        | Où                                               |
| ------------------------------------------- | ------------ | ------------------------------------------------ |
| **≤ 500 lignes brutes** / fichier           | `max-lines`  | blancs et commentaires **inclus**                |
| **≤ 3 paramètres** / fonction               | `max-params` | au-delà : un objet `options` typé, ou une classe |
| **complexité cyclomatique ≤ 10** / fonction | `complexity` | au-delà : extraire les branches                  |

Les mêmes bornes couvrent les trois applications, leurs paquets, les tests, les traductions,
les cartes et les modules générés. Les styles comptent aussi dans la limite de longueur.
Corriger le générateur dès que son résultat dépasse la limite.

## 2. Dépendances

Les applications consomment les paquets partagés. Une application ne doit importer aucune autre
application. Aucun paquet ne doit dépendre d’une application. Les dépendances entre paquets
doivent rester acycliques. Le contrôle `scripts/check-ratchet.test.ts` vérifie les imports,
les limites effectives et les désactivations locales.

## 3. Découpage

Préserver les contrats publics, la portée des styles, l’ordre des opérations et les scénarios
de test. Déplacer une responsabilité complète avec ses types et ses tests. Les modules métier
définissent les opérations qu’ils utilisent. Les adaptateurs relient ces opérations aux fichiers,
à la base ou au rendu. Justifier chaque abstraction en revue de code.

## 4. Vérification

```
pnpm lint
pnpm test:ratchet
pnpm typecheck
pnpm test
```

## 5. Autres règles dures

- **Pas d'emoji dans l'interface** — banni par ESLint (`no-restricted-syntax`). Les marques
  typographiques déjà utilisées par le design (✓ ◉ ◐ ★ ♩) restent autorisées.
- `.claude/` et `_to_delete/` doivent rester dans les `ignores` d'ESLint.
