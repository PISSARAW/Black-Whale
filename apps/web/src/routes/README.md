---
titre: Routes publiques de Black Whale
etage: 2
couvre:
  - apps/web/src/routes/**
depend-de: [09-la-facade-web, 08-le-spoiler]
revu-le: 2026-12-31
empreinte: 91b24ac
decisions: [adr-006]
---

# Routes publiques de Black Whale

[La façade web](../../../../docs/carte/09-la-facade-web.md) · [Ajouter une route](../../../../docs/geste/une-route.md)

**Entrée** — Le [chargement racine](+layout.server.ts) donne au bandeau la limite de lecture, les bornes du catalogue et les éléments jouables. Le [layout](+layout.svelte) conserve les commandes communes entre deux pages.

**Limite** — Une page qui lit un événement par son identifiant doit vérifier elle-même sa visibilité. Le filtrage du menu laisse les liens directs accessibles.

## Où intervenir

- Pour la destination d’une URL traduite, ouvrir [le routage partagé](../hooks.ts). Les chemins français et anglais aboutissent aux mêmes fichiers.
- Pour une lecture réservée au serveur, suivre [la carte du navire](ship/README.md). Son layout garde le catalogue et sa page charge la scène demandée.
- Pour une écriture disponible sur plusieurs pages, suivre le [formulaire de limite de lecture](spoiler-limit/README.md). Une réponse contenant un état personnel doit rester hors des caches partagés.

## Vérifier

[Les tests de navigation](../../../../tests/navigation-focus.spec.ts) vérifient le retour du focus après une recherche. [Les tests de lecture](../../../../tests/spoiler-boundaries.spec.ts) examinent le HTML et les liens accessibles dans les deux langues.

`pnpm test:e2e tests/navigation-focus.spec.ts tests/spoiler-boundaries.spec.ts`
