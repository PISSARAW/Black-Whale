---
titre: Géographie et personnages de Greed Island
etage: 2
couvre:
  - packages/island-kit/package.json
  - packages/island-kit/src/**/*.ts
depend-de: [07-les-modes, 03-l-identite]
revu-le: 2026-12-31
empreinte: 6e11d3d
decisions: [adr-006]
---

# Géographie et personnages de Greed Island

**Promet** de partager le relief, les passages et les apparences entre la visite de l’île et les autres vues.
**Refuse** de conserver la progression d’une expédition ou de déterminer la limite de lecture d’un visiteur.
**Entrée publique** — [Sous-chemins TypeScript et ressources](package.json).
**Carte** — [Les modes](../../docs/carte/07-les-modes.md).

Pour déplacer une entrée, vérifier les coordonnées de [la géographie](src/geography.ts)
puis la destination résolue par [les passages](src/worldPassages.ts).
Pour une tenue, partir du [catalogue](src/cast/catalogue.ts) et de
[l’apparence de l’édition](src/cast/editionLooks.ts).
Le [modèle de la fiche personnage](../../apps/web/src/routes/characters/model/wardrobe.test.ts)
vérifie « does not disclose disguises or undated changes at a reading limit ».

Lancer `pnpm --filter @black-whale/island-kit typecheck` et
`pnpm --filter @black-whale/web test characters/model/wardrobe`.
