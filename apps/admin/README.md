---
titre: Admin App
etage: 2
couvre:
  - apps/admin/**
depend-de: [10-l-admin]
revu-le: 2026-12-31
empreinte: 588f913
decisions: []
---

# Administration

L’administration regroupe les opérations éditoriales et le suivi du site. La [carte de l’administration](../../docs/carte/10-l-admin.md) décrit son périmètre. Pour modifier une page ou une action, suivre la [fiche des routes](src/routes/README.md).

## Comprendre un refus d’accès

Commencer par `apps/admin/src/hooks.server.ts`. Une page protégée sans session valide redirige vers la connexion. Un appel à l’API reçoit une réponse 401 afin que son client puisse traiter le refus. La sonde de santé et la requête de déconnexion par POST restent accessibles sans session valide.

Pour une session rejetée, lire `apps/admin/src/lib/server/session.ts` avec `apps/admin/src/lib/server/session-store.ts`. La vérification prend en compte le registre des sessions. Un registre indisponible ne doit jamais ouvrir l’accès.

## Vérifier

```sh
pnpm --filter @black-whale/admin test src/lib/server/session.test.ts
```

Contrôler aussi les réponses d’une page protégée et d’une route API après déconnexion. Les inscriptions de diagnostic doivent conserver la référence d’erreur sans exposer de secrets.
