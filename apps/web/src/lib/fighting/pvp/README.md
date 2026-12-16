# PvP privé

Le contrat utilisateur et l’autorité sont décrits dans [PVP.md](../PVP.md).
L’[étape 4](../STEP4.md) précise les générations de commandes et les limites de
la resimulation privée.

Le web propose les duels autoritaires par HTTP/SSE et leurs vues filtrées. Le
rollback expérimental reste sur les bancs de test. Son initialisation et son
relais exigent un contrat distinct pour les informations privées des deux
sièges avant une réouverture. Les requêtes d’anciens clients reçoivent
`ROLLBACK_UNAVAILABLE` (HTTP 410).

- `client.ts` valide les vues, coordonne transport, génération et présentation.
- `serverMatch.ts` est le seul arbitre qui avance le moteur et attribue les ticks.
- `rollback/frameInput.ts` définit l'entrée d'une frame (commandes et contrôles tenus des
  deux places) et le pas commun `stepPvpFrame` : place 1 puis place 2, puis le tick. L'arbitre
  l'utilise, ainsi que la session de rollback (lot L2 de
  [clash-netcode-rollback.md](../../../../../../docs/clash-netcode-rollback.md)).
- `rollback/session.ts` est la session de rollback, sans réseau ni horloge : délai d'entrée
  commun, prédiction « dernière entrée tenue, aucune commande », resimulation depuis la
  première frame mal prédite, attente au-delà de la fenêtre, empreintes des frames confirmées
  échangées pour détecter une désynchronisation. Les états sont gardés par référence.
- `rollback/loopback.ts` relie deux sessions par un canal en mémoire (délai, gigue, pertes,
  réordonnancement) et les compare à une simulation de référence ; il ne sert qu'aux tests.
  `session.long.test.ts` (activé par `ROLLBACK_LONG=1`) porte le critère complet du lot L2.
- `rollback/codec.ts`, `timeSync.ts` et `socketClient.ts` portent la session sur le socket
  du relais (`$lib/server/clashRollbackRelay.ts`, `clashRollbackSocket.ts`) ; le client ne
  dépend que d'une interface WebSocket minimale. `rollback/browserClient.ts` relie le duel privé
  expérimental à ce transport. `$lib/server/clashRollbackRound.ts` applique les deux entrées
  confirmées, et le salon relance la session depuis l'état confirmé après une coupure.
- `controlUpload.ts` exige manche/génération à la frontière HTTP ; `inputReceipt.ts`
  distingue les reçus courants des réponses périmées.
- `controlGate.ts` exige le relâchement après une nouvelle génération de duel.
- `inputPipeline.ts` conserve les paquets immuables et les retransmet jusqu’à reçu.
- `snapshotStream.ts` gère SSE, annulation et remplacement des flux muets.
- `prediction.ts` et `predictionHistory.ts` reconstruisent une présentation privée
  bornée ; aucun résultat de cette simulation ne repart au serveur.
- `view.ts` et `spectator.ts` filtrent les informations avant leur transmission.

Les tests de ce dossier couvrent les deux places, le roster, délais/gigue/pertes
applicatives, replays, coûts, consentements, interruptions et informations privées.
Les scénarios de `controlEpoch.test.ts` ne changent aucun pouvoir du Nen.

## Mesures et réordonnancement

En duel, l’interface affiche la médiane et la variation moyenne des cinq
dernières requêtes HTTP réussies. Les échantillons sont réinitialisés à la perte
de connexion. Les mesures de la file sont indépendantes et calculées par le
serveur.

Sur le banc de rollback, une entrée connue après un trou de livraison sert
de base à la prédiction des contrôles maintenus suivants. Les commandes
ponctuelles ne sont jamais répétées. Les entrées tardives restent transmises
à la session pour correction. Seules les nouvelles frames alimentent
l’estimation du décalage. Seul l’écho de la dernière sonde en attente peut
mettre à jour le temps aller-retour, une seule fois.
