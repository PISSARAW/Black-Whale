---
titre: Comparer les modèles de la visite et de Clash
etage: 2
couvre:
  - apps/web/ui-tests/manga-cast/**
  - apps/web/scripts/check-manga-cast.mjs
depend-de: [05-la-visite]
revu-le: 2026-12-31
empreinte: fd2b8fc
decisions: [adr-006]
---

# Comparer les modèles de la visite et de Clash

`apps/web/ui-tests/manga-cast/main.ts` montre les modèles de la visite sur la ligne supérieure. Pour les personnages disponibles dans Clash, la ligne inférieure montre leur version de combat. Pour les autres, elle propose une vue de trois quarts. Tenir compte de cette distinction avant de comparer deux silhouettes.

## Reproduire un contrôle

Depuis la racine, lancer `node apps/web/scripts/check-manga-cast.mjs`. Le script sert la page en local, ouvre Chromium et attend que la scène fournisse son interface de test. Utiliser `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` pour choisir le navigateur et `MANGA_CAST_OUTPUT` pour isoler les résultats.

La [comparaison archivée](../../../../docs/comparaisons/tour-clash-40/README.md) décrit ses conditions de prise de vue et sa révision. Conserver ses images et son manifeste ensemble. Documenter une nouvelle mesure séparément pour garder le lien entre un résultat et le code qui l’a produit.
