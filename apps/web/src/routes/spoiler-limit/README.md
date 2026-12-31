---
titre: Modification de la limite de lecture
etage: 2
couvre:
  - apps/web/src/routes/spoiler-limit/**
depend-de: [08-le-spoiler]
revu-le: 2026-12-31
empreinte: 353631f
decisions: [adr-006]
---

# Modification de la limite de lecture

[Le spoiler](../../../../../docs/carte/08-le-spoiler.md)

**Entrée** — [La requête POST](+server.ts) sert au formulaire du bandeau sur toutes les pages, même sans JavaScript. Le traitement confie la lecture et l’écriture des cookies au [module serveur](../../lib/server/spoiler.ts).

**Limite** — Le champ vide d’une modification manuelle avec `intent=apply` conserve la limite. Le bouton `clear` la supprime. Une synchronisation sans intention et avec une valeur vide signifie aussi un accès intégral.

## Où intervenir

- Enregistrer la révision avant de lire le corps du formulaire. Une ancienne requête plus lente ne doit pas annuler un choix ultérieur.
- Vérifier le chapitre avec [les bornes du catalogue](../../lib/server/effectiveLimit.ts). Zéro reste un choix valide. Une valeur excessive ou incorrecte conserve la limite précédente.
- Limiter le retour à un chemin local. Si le nouveau seuil masque le chapitre ouvert, la redirection `303` rejoint son index dans la langue du lecteur.

## Vérifier

[Les tests de la route](spoiler-limit.test.ts) simulent des réponses désordonnées, des envois incomplets et des redirections externes. [Les tests du bandeau](../../../../../tests/spoiler-controls.spec.ts) contrôlent le parcours dans le navigateur.

`pnpm --filter @black-whale/web test src/routes/spoiler-limit`
