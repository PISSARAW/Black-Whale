---
titre: Les modes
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
depend-de:
  - 04-le-nen
  - 05-la-visite
  - 09-la-facade-web
  - 11-les-donnees
revu-le: 2026-12-31
empreinte: fa421e5
decisions:
  - adr-006
---

# Les modes

> Pour modifier une partie, distinguer la règle qui change le résultat, la session qui applique les commandes et la vue qui les présente. Les sept expériences ci-dessous partagent des outils, avec des règles propres à chacune.

## Le trajet d’une commande

Dans Arena, [la route](../../apps/web/src/routes/arena/+page.ts) choisit les paramètres compatibles avec le catalogue du lecteur. [La session](../../apps/web/src/routes/arena/ArenaSession.svelte.ts) reçoit les intentions. [La boucle du match](../../apps/web/src/routes/arena/ArenaMatch.ts) fait avancer le duel. [Le moteur de combat](../../apps/web/src/lib/combat/reducer.ts) résout les échanges et [l’arbitre](../../apps/web/src/lib/arena/match.ts) applique les conditions du format. La [vue](../../apps/web/src/routes/arena/+page.svelte) présente le résultat.

En ligne, le client peut prédire une commande avant sa confirmation. Pour un écart entre les deux joueurs, examiner [le rapprochement des commandes et des états](../../apps/web/src/lib/arena/pvp/rollbackClient.ts) avant de toucher aux déplacements.

## Par où entrer

| Question                                                    | Première lecture                                                                             | Frontière                                                                                                                                          |
| ----------------------------------------------------------- | -------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pourquoi cette mission choisit-elle ce terrain ?            | [Arena](../../apps/web/src/routes/arena/README.md)                                           | Les paramètres de campagne et d’arcade précèdent les réglages libres.                                                                              |
| Pourquoi une sélection persiste-t-elle entre deux écrans ?  | [Clash](../../apps/web/src/routes/fighting/README.md)                                        | Le layout conserve le jeu pendant la préparation. Le [moteur Clash](../../packages/clash/src/lib/fighting/engine.ts) résout les actions de combat. |
| Qui change l’appartement de la chasse ?                     | [HuntSession](../../apps/web/src/routes/hunt/HuntSession.svelte.ts)                          | La [chasse](../../apps/web/src/routes/hunt/README.md) fournit le terrain et l’objectif à la scène de visite.                                       |
| Quand une identification permet-elle encore de fuir ?       | [Passage vers Arena](../../apps/web/src/lib/infiltration/arenaBridge.ts)                     | [L’infiltration](../../apps/web/src/routes/infiltration/README.md) conserve la décision d’extraction après le duel.                                |
| Pourquoi une enquête est-elle absente ?                     | [Catalogue des enquêtes](../../apps/web/src/lib/investigation/catalog.ts)                    | [Le chargement individuel](../../apps/web/src/routes/investigation/README.md) contrôle aussi les liens directs.                                    |
| Pourquoi un personnage est-il encore présent dans le film ? | [Projection de la reconstruction](../../apps/web/src/lib/reconstruction/serverProjection.ts) | [Le film](../../apps/web/src/routes/reconstruction/README.md) masque la fin d’une présence si elle tombe après le chapitre du lecteur.             |
| Pourquoi une campagne ne reprend-elle plus ?                | [Chargement de campagne](../../apps/web/src/routes/strategy/campaign.ts)                     | [La stratégie](../../apps/web/src/routes/strategy/README.md) suspend une progression devenue invisible, sans la supprimer.                         |

## Les frontières à préserver

- **Géométrie et règles.** [La session d’infiltration](../../apps/web/src/routes/infiltration/InfiltrationSession.svelte.ts) réutilise le terrain et le graphe de chasse. L’alerte, les témoins et l’issue de mission relèvent de [sa propre boucle](../../apps/web/src/lib/infiltration/loop.ts).
- **Progression et canon.** Le joueur peut modifier une partie ou une comparaison locale. Conserver séparément les faits lus côté serveur, les données de partie et celles qui servent à reprendre une expérience. Une sauvegarde antérieure ne doit jamais rouvrir des choix masqués par le [seuil de lecture](08-le-spoiler.md).
- **Cycle de vie.** Les contrôles et les horloges appartiennent à la session qui les installe. Lors d’une navigation, contrôler leur arrêt dans [HuntPlay](../../apps/web/src/routes/hunt/HuntPlay.svelte.ts) ou le nettoyage au démontage de la session d’infiltration.

## Vérifier

1. Tester la décision indépendamment du rendu avec `pnpm --filter @black-whale/web test src/lib/arena/match.test.ts src/lib/infiltration/arenaBridge.test.ts src/routes/strategy`.
2. Exercer les transitions, la navigation et la reprise avec `pnpm test:e2e tests/arena.spec.ts tests/fighting-navigation.spec.ts tests/hunt.spec.ts tests/infiltration.spec.ts`.
3. Pour une nouvelle expérience, suivre [Ajouter un mode jouable](../geste/un-mode-jouable.md).
