---
titre: L'admin
etage: 1
couvre:
  - apps/admin/**
  - apps/admin/src/routes/**
depend-de: []
revu-le: 2026-12-31
empreinte: eb98a79
decisions: [adr-006]
---

# L’administration

> L’application d’administration consulte les données du catalogue et propose des opérations éditoriales. Son contrôle de session, ses formulaires et son accès aux données sont propres à cette application.

## De la connexion à une écriture

1. [Le hook serveur](../../apps/admin/src/hooks.server.ts) vérifie la session avant de résoudre la requête. Une page protégée redirige un visiteur anonyme vers la connexion. Une requête sous `/api/` reçoit un refus JSON en `401`. Une vérification indisponible renvoie `503`.
2. [La connexion](../../apps/admin/src/routes/login/+page.server.ts) limite les tentatives par adresse, vérifie le mot de passe puis crée la session. La destination de retour doit être un chemin interne.
3. [La session](../../apps/admin/src/lib/server/session.ts) associe un jeton signé à une entrée du [registre serveur](../../apps/admin/src/lib/server/session-store.ts). [La déconnexion](../../apps/admin/src/routes/logout/+server.ts) révoque la session et supprime le cookie.
4. [Le layout](../../apps/admin/src/routes/+layout.server.ts) communique aux pages l’état de connexion et la limite de lecture administrative. Les [routes](../../apps/admin/src/routes/README.md) portent les chargements et les actions éditoriales.

## Les frontières

- **Accès.** La sonde de santé et la déconnexion par POST sont traitées avant la vérification de session. Une session déjà terminée peut ainsi être nettoyée. Les réponses administratives sont privées et exclues du cache.
- **Événements.** [Le formulaire](../../apps/admin/src/routes/events/new/eventForm.ts) valide les valeurs. [L’action](../../apps/admin/src/routes/events/new/+page.server.ts) vérifie les références avant de confier la création à [une transaction](../../apps/admin/src/routes/events/new/events.server.ts). Une référence manquante doit être signalée avant toute écriture.
- **Théories.** [La boîte de réception](../../apps/admin/src/routes/theory-inbox/+page.server.ts) et [les revendications](../../apps/admin/src/routes/theory-claims/+page.server.ts) vérifient explicitement l’autorisation. Elles peuvent refuser une décision devenue obsolète. Une réponse `409` invite à relire l’état courant.
- **Lecture.** [La liste des personnages](../../apps/admin/src/routes/characters/+page.server.ts) effectue une lecture. Une nouvelle mutation doit avoir une action explicite qui valide les entrées et traite les conflits.

## Par où entrer

Pour une boucle de redirection, reproduire d’abord le cas dans [les tests du hook](../../apps/admin/src/hooks.server.test.ts). Pour un cookie absent après identification, vérifier [le test de connexion](../../apps/admin/src/routes/login/page.server.test.ts) qui simule une défaillance du stockage. Pour une erreur de chronologie, [les tests d’événement](../../apps/admin/src/routes/events/new/eventForm.test.ts) distinguent la séquence de présentation et l’ancrage d’un retour en arrière.

## Vérifier

- Exécuter `pnpm --filter @black-whale/admin test` pour les accès, sessions et formulaires.
- Exécuter `pnpm --filter @black-whale/admin typecheck` pour les contrats entre actions et vues.
