---
titre: Lisibilité des visages en combat
etage: 2
couvre:
  - apps/web/ui-tests/fighting-face-readability/**
depend-de: [07-les-modes]
revu-le: 2026-12-31
empreinte: 1a58105
decisions: [adr-006]
---

# Lisibilité des visages en combat

Ouvrir `apps/web/ui-tests/fighting-face-readability/Fixture.svelte` pour retrouver les conditions de comparaison. Le banc isole deux combattants dans une scène simple. Conserver le même guerrier, le même cadrage et la même orientation des deux côtés avant d’attribuer un écart au modèle.

La [fiche sur la lisibilité](../../src/lib/fighting/FACE_READABILITY.md) relie les réglages au rendu du jeu et aux tests des portraits. Une variation de topologie ou de pose doit être analysée dans le constructeur partagé, sans corriger uniquement l’image du banc.

## Reproduire

Depuis `apps/web`, construire le banc puis servir le résultat avec la même configuration Vite.

```sh
pnpm exec vite build --config ui-tests/fighting-face-readability/vite.config.ts
pnpm exec vite preview --config ui-tests/fighting-face-readability/vite.config.ts
```

Comparer les statistiques sur la même machine. Le coût mesuré dans cette scène isolée ne donne pas la cadence d’un duel complet sur téléphone.
