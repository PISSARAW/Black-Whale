---
titre: Ajouter un mode jouable
etage: 1
couvre:
  - apps/web/src/lib/arena/**
  - apps/web/src/lib/combat/**
  - apps/web/src/lib/fighting/**
  - apps/web/src/lib/hunt/**
  - apps/web/src/lib/infiltration/**
  - apps/web/src/lib/investigation/**
  - apps/web/src/lib/reconstruction/**
  - apps/web/src/lib/strategy/**
  - apps/web/src/routes/arena/**
  - apps/web/src/routes/fighting/**
  - apps/web/src/routes/hunt/**
  - apps/web/src/routes/infiltration/**
  - apps/web/src/routes/investigation/**
  - apps/web/src/routes/reconstruction/**
  - apps/web/src/routes/strategy/**
  - packages/clash/src/lib/fighting/engine.ts
  - apps/web/src/lib/tour/modePaths.ts
  - apps/web/src/lib/server/playable-route-limit.ts
  - apps/web/src/lib/components/game/modeKeyboard.ts
  - tests/tour-visit-modes.spec.ts
  - tests/infiltration.spec.ts
depend-de: [07-les-modes, 08-le-spoiler, 09-la-facade-web]
revu-le: 2026-12-31
empreinte: d6ac68f
decisions: [adr-002, adr-006]
---

# Ajouter un mode jouable

1. Définir l’état initial, les commandes et les issues de la partie sur le modèle de [l’infiltration](../../apps/web/src/lib/infiltration/state.ts). Dans [les tests de règles](../../apps/web/src/lib/infiltration/state.test.ts), partir d’un état connu pour vérifier un succès, un échec et une commande impossible.
2. Séparer la progression temporelle des entrées du joueur en suivant [la boucle de mission](../../apps/web/src/lib/infiltration/loop.ts). Si la partie peut être reprise, vérifier aussi [le format de sauvegarde](../../apps/web/src/lib/infiltration/persistence.ts) et l’ordre des [commandes rejouées](../../apps/web/src/lib/infiltration/replay.test.ts).
3. Relier la vue aux règles comme dans [la session d’infiltration](../../apps/web/src/routes/infiltration/InfiltrationSession.svelte.ts) et [sa page](../../apps/web/src/routes/infiltration/+page.svelte). Raccorder le clavier et les commandes tactiles aux mêmes intentions. Retirer les écouteurs et arrêter les horloges au démontage.
4. Si le départ dépend du récit, préparer les données côté serveur comme dans [la stratégie](../../apps/web/src/routes/strategy/+page.server.ts). Filtrer la liste avant de résoudre le choix demandé, y compris pour un [favori enregistré](../../apps/web/src/routes/strategy/operations.test.ts).
5. Inscrire l’entrée et son éventuel seuil dans [les chemins de visite](../../apps/web/src/lib/tour/modePaths.ts). Vérifier que [le contrôle serveur](../../apps/web/src/lib/server/playable-route-limit.ts) protège les arrivées directes et que les sous-pages appliquent leurs propres restrictions si nécessaire.
6. Rédiger la fiche de la route à partir de [l’exemple d’infiltration](../../apps/web/src/routes/infiltration/README.md) et compléter [la carte des modes](../carte/07-les-modes.md). Y indiquer où se décide le verdict et ce qui persiste après la sortie.
7. Adapter [le parcours de mission](../../tests/infiltration.spec.ts) pour exercer l’entrée, les commandes, la reprise et la sortie du nouveau mode. Ajouter son cas de navigation dans [les modes de visite](../../tests/tour-visit-modes.spec.ts).
8. Depuis la racine, lancer `pnpm --filter @black-whale/web test`, `pnpm --filter @black-whale/web typecheck` puis `pnpm test:e2e`. Mettre à jour l’inventaire avec `pnpm doc:gen` et vérifier les liens avec `pnpm doc-lint`.
