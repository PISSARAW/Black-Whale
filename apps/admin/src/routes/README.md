---
titre: Routes d’administration
etage: 2
couvre:
  - apps/admin/src/routes/**
depend-de: [10-l-admin]
revu-le: 2026-12-31
empreinte: b831060
decisions: [adr-006]
---

# Routes d’administration

[Administration](../../../../docs/carte/10-l-admin.md)

**Entrée** — Le [contrôle de session](../hooks.server.ts) précède les chargements et les actions. Le [layout](+layout.server.ts) expose `locals.authenticated` et la limite de lecture propre à l’administration.

**Limite** — Masquer une commande dans le layout ne protège aucune écriture. Une action reste joignable directement. L’accès aux données et les vérifications des références ont lieu sur le serveur.

## Où intervenir

- [Connexion](login/+page.server.ts) et [déconnexion](logout/+server.ts) créent ou révoquent la session. Le retour après connexion reste sur le même site.
- [Création d’un événement](events/new/+page.server.ts) valide le formulaire et les références avant d’ouvrir la transaction. Un succès redirige vers la liste.
- [Boîte de réception](theory-inbox/+page.server.ts) et [revendications](theory-claims/+page.server.ts) contrôlent l’autorisation puis l’état de la ligne. Une décision concurrente peut renvoyer `409`. Recharger la ligne avant de décider à nouveau.

## Vérifier

[Le test du hook](../hooks.server.test.ts) distingue la redirection HTML du refus JSON. [Le test de connexion](login/page.server.test.ts) refuse le cookie si la session ne peut être enregistrée. [Le test du formulaire](events/new/eventForm.test.ts) couvre les références absentes.

`pnpm --filter @black-whale/admin test`
