# Theory Engine — contexte du voyage

Le serveur reconstitue un dossier à partir du catalogue chargé au démarrage.
Une mise à jour des données nécessite donc un redémarrage du serveur.

```http
GET /theories/context?chapter=369&actor=furykov&actor=loberry
```

Le chapitre est obligatoire et doit figurer dans le catalogue du voyage à partir du 359.
La limite de lecture du visiteur reste prioritaire. Répéter `actor` pour comparer
jusqu’à douze identifiants de personnages. Les doublons sont regroupés dans l’ordre demandé.

- `readerFacts` contient les événements sourcés du voyage dans leur ordre chronologique,
  avec le chapitre de la scène, le titre, le lien et les bornes temporelles disponibles.
  Une révélation tardive peut ainsi décrire une scène plus ancienne.
- `targetEventId` désigne le dernier instant du voyage reconstitué. Un retour en arrière
  ne fait pas reculer ce repère.
- `characters[].position` conserve le statut, la méthode et les sources du World Model.
  Au chapitre 369, la présence de Furykov en chambre 1014 est confirmée, celle de Loberry
  est possible. Une position `LAST_KNOWN` est historique. `UNKNOWN` et `CONFLICT`
  ne permettent pas de conclure à une absence.
- `characters[].states` décrit les états physiques et sociaux documentés. Les
  `eventIds` des états et positions renvoient à `readerFacts`.
- `characters[].knowledge` contient les informations attribuées à cet individu,
  avec les sources des guides. Un propos rapporté peut être faux. Une liste vide
  ne prouve pas l’ignorance du personnage.

La réponse est privée et sans cache. La route renvoie 400 pour une syntaxe invalide,
404 pour une sélection indisponible ou masquée et 429 au-delà de 30 requêtes par minute
par adresse et par processus. Aucun score ni texte de fan ne fait partie de ce dossier.

## Registre éditorial

Les pages `/theories` et `/fr/theories` acceptent `q` et `chapter`. Par exemple,
`/fr/theories?chapter=370&q=kurapika` recherche les versions courantes visibles
à cette limite. La recherche globale référence uniquement la page du registre.

Pour ajouter une fiche dans `apps/web/src/lib/server/theories/catalog.ts` :

1. Choisir un identifiant stable et une première entrée dans `versions`.
   Rédiger en français et anglais le titre et le résumé de l’idée attribuée.
2. Citer en premier la publication de cette version avec son auteur, sa date
   au format AAAA-MM-JJ et un lien direct sans paramètres de suivi. Les autres
   références sont complémentaires. Pour Discord, vérifier le droit de publier
   le message et le lien, puis confirmer avec `publicationApproved: true`.
3. Définir `chapter` comme seuil éditorial de lecture pour toute la version,
   y compris les informations que révèlent les liens. Ce seuil ne prouve
   ni l’antériorité de l’idée ni la date de sortie du chapitre.
4. Décomposer la proposition en hypothèses identifiables. Donner pour chacune
   un critère de vérification éditorial et les identifiants de 1 à 12 personnages.
   Les liens ouvrent le dossier P0 au chapitre choisi par le lecteur.
5. Pour une évolution, ajouter une version complète en fin de liste.
   Conserver les identifiants des hypothèses inchangées. Les dates principales
   et les chapitres doivent être croissants ou égaux. La revue Git permet
   de vérifier que les anciennes versions sont préservées.

Les deux fiches initiales résument les titres et descriptions publics des vidéos.
Les hypothèses et leurs critères sont des reformulations éditoriales. Le registre
ne transmet aucun texte de fan au catalogue canonique.

## P2 — Plausibilité au chapitre sélectionné

Le serveur évalue la version courante après filtrage du registre. Les règles de
`apps/web/src/lib/server/theories/evidence.ts` sont indexées par identifiant de
théorie, numéro de version et identifiant d’hypothèse. Toute nouvelle version
commence sans score jusqu’à la revue de ses règles. Les anciennes versions
restent consultables sans évaluation rétrospective.

Chaque règle cite un événement du dossier P0. Sans événement visible, aucune
justification, aucun lien et aucun point ne sont envoyés. La lecture proposée
pour la scène est éditoriale. Les règles spatiales interrogent le World Model
à l’instant cité. Une présence simultanée confirmée indique une occasion.
Une séparation confirmée réfute uniquement une hypothèse qui impose la
présence dans la même chambre (`required`). Une dernière position connue ne
suffit jamais. La capacité de contrôler Silent Majority à distance reste ouverte.

### Calcul

- `context` ne pèse rien. Sans autre élément, la valeur est `null`.
- Chaque événement distinct apporte +10 pour `support` ou −10 pour
  `objection` à partir de 50. Deux lectures opposées d’un même événement
  s’annulent. Les scores ouverts sont bornés entre 10 et 90.
- `confirm` et `refute` exigent une preuve décisive. Ils fixent le score
  de l’hypothèse à 100 ou 0. En présence des deux, le conflit suspend le score.
- Toutes les hypothèses sont nécessaires. Une réfutation suffit à invalider la
  théorie. Sinon, un conflit suspend son évaluation. Seule la confirmation de
  toutes les hypothèses donne 100. Dans les autres cas, on recalcule le bilan
  sur les événements uniques de toutes les hypothèses. Une confirmation
  partielle compte comme un soutien par événement.
- La couverture indique combien d’hypothèses ont un élément orienté.
  Un bilan équilibré de 50 se distingue donc d’une absence d’indices.

Ces poids sont des choix éditoriaux sans calibration statistique. Les scores
sont calculés à la lecture. Aucun historique de scores n’est stocké au P2.

## P3 — Historique et conditions nécessaires

La commande de construction web exécute `scripts/build-theory-history.mjs` après
Vite. Elle relit tous les chapitres du catalogue du voyage, dans l’ordre de
lecture, avec les règles et les sources du dépôt. Un nouveau chapitre intégré
aux données déclenche donc un recalcul à la prochaine construction. Il faut
toujours documenter les nouveaux indices dans les règles éditoriales.

Le résultat se trouve dans `apps/web/build/theory-history.json` par défaut, hors
du répertoire client. Le serveur lit ce fichier une fois par processus. En
développement, il le reconstitue en mémoire. Les modifications de données
requièrent un redémarrage en développement. La réponse ne contient que les
changements visibles au chapitre demandé, dans la limite du lecteur.

Seuls le premier état et les changements sont conservés. Une période sans
changement reprend le dernier état. Les écarts en points comparent deux scores
numériques de la même version. La fiche signale les indices apparus ou retirés,
les sources et les conditions nécessaires. Cet historique reconstitue le passé
avec le barème actuel. Il ne constitue pas un relevé immuable des prédictions
réellement publiées.

### Déclarer une dépendance

Pour une version qui exige qu’une autre théorie soit vraie, ajouter
`requires: ['identifiant-de-la-theorie']` à la version concernée. Le lien
suit la version de la théorie requise visible au chapitre évalué. Réserver ce
champ aux conditions logiquement nécessaires. Un sujet commun ne suffit pas.

Le serveur résout toutes les dépendances avant le filtre de recherche. Une
condition réfutée entraîne la réfutation des théories qui en dépendent. Sinon,
un conflit suspend le score, puis une condition inconnue le laisse indéterminé.
Pour les scores numériques, la valeur finale est le minimum du score direct et
des scores des conditions nécessaires. Ainsi une même condition partagée par
plusieurs chemins ne pénalise pas plusieurs fois le résultat. Un cycle ou une
condition invisible à la date d’évaluation fait échouer la construction.

## P4 — Theory Arena

Le registre et la recherche renvoient à `/theories/arena` et à
`/fr/theories/arena`. Exemple de comparaison partageable :

```http
GET /fr/theories/arena?chapter=420&a=beyond-no-royal-child&b=bw-012
```

Le serveur applique la limite du lecteur avant de produire les choix et les
branches du graphe. Un identifiant absent ou masqué donne la sélection par
défaut. Les deux colonnes portent toujours sur deux fiches distinctes.
Le graphe est centré sur A. Sélectionner une branche remplace B, inverser
les deux fiches change le centre. La comparaison conserve les scores du P3.
Elle aligne les arguments par identifiant de scène. Un argument absent d’une
colonne ne vaut jamais réfutation.

Dans `apps/web/src/lib/server/theories/arena.ts`, chaque proposition de
`points` porte une question bilingue et deux listes de réponses opposées.
Les clés associent un identifiant à son numéro de version. Deux réponses
opposées à la même question suffisent pour signaler une incompatibilité.
Un accord sur un point ne garantit pas que les deux théories soient vraies.
Les paires de `complements` décrivent deux parties d’une explication possible.
Ces annotations doivent être revues pour chaque nouvelle version.

Les autres liens proviennent des conditions nécessaires du P3, des personnages
et des thèmes du registre. Leur présence ne change pas la plausibilité.

## P5 — Communauté

Le répertoire `/theories/community` regroupe les fiches visibles au chapitre
choisi par plateforme et nom de la première source. Les profils publics
`/theories/creators/[slug]` conservent les crédits des reprises. Deux comptes
homonymes sur la même plateforme peuvent être regroupés. Vérifier les crédits
avant publication et créer une nouvelle version en cas de changement de source.

Le classement exige trois fiches tranchées par profil et divise le nombre
de confirmations par le total des confirmations et réfutations. Une seule
version par fiche est comptée au chapitre consulté. Le classement mesure les
résultats du corpus recensé, y compris les reprises. Les votes du public
ne modifient ni la plausibilité ni le classement.

Au premier envoi, le navigateur reçoit un cookie aléatoire HttpOnly
`theoryVisitor` valable un an. Sa seule empreinte identifie les choix en base.
Chaque vote porte sur une version et peut être modifié ou retiré. Le suivi
d’une fiche couvre aussi ses futures versions. Suivre un profil ajoute ses
fiches au même fil, sans doublons ni envoi de courriel. Effacer le cookie
fait perdre l’accès à ces choix sans effacer les lignes en base. Ce dispositif
ne garantit pas un vote unique par personne.

Pour revendiquer une version, générer un code sur sa fiche, le publier depuis
le compte source puis demander une vérification. Dans l’administration
`/theory-claims`, ouvrir la source et vérifier que le code exact figure sur
la publication ou le profil du compte crédité. Refuser un code déposé par
un autre compte en commentaire. L’approbation, révocable, atteste du contrôle
du compte source pour cette version. Elle ne confère aucun droit d’édition
et ne certifie ni la paternité de l’idée ni sa véracité.

Au déploiement, appliquer la migration Prisma
`20261214000100_theory_community` avec `prisma migrate deploy` depuis
`packages/database` et régénérer le client pour les deux applications.

## P6 — Collecte et revue privée

La page administrateur `/theory-inbox` rassemble des pistes à vérifier. Le
collecteur cherche des publications récentes sur la succession. Il ne transcrit
aucune vidéo et ne déduit aucune prédiction du seul titre. Les requêtes sont
définies dans `apps/admin/src/lib/server/discovery/sources.ts`.

### Activation sur le serveur

1. Appliquer la migration `20261214000200_theory_discovery` avec
   `prisma migrate deploy` depuis `packages/database`. Régénérer le client Prisma
   et reconstruire l’administration avec le catalogue à jour.
2. Configurer uniquement les sources autorisées dans l’environnement de
   l’administration. Garder les secrets hors du dépôt. Vérifier les quotas et
   les frais du compte avant activation.
3. Définir `THEORY_DISCOVERY=true` et recréer le service admin. Le mode
   développement et la compilation ne lancent aucune collecte. Vérifier les
   plateformes configurées et le bilan du dernier passage dans la file.

| Source                                                                                         | Variables                                                                                  | Périmètre par passage                                                                                                                                           |
| ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [YouTube](https://developers.google.com/youtube/v3/docs/search/list)                           | `THEORY_YOUTUBE_KEY`                                                                       | 25 vidéos récentes                                                                                                                                              |
| [Reddit](https://support.reddithelp.com/hc/en-us/articles/16160319875092-Reddit-Data-API-Wiki) | `THEORY_REDDIT_ID`, `THEORY_REDDIT_SECRET`, `THEORY_REDDIT_REFRESH`, `THEORY_REDDIT_AGENT` | Client OAuth confidentiel, jeton de renouvellement avec lecture et User-Agent identifiable. 25 posts de r/HunterXHunter                                         |
| [X](https://docs.x.com/x-api/posts/search-recent-posts)                                        | `THEORY_X_TOKEN`                                                                           | Jeton Bearer de recherche récente, 25 résultats hors republications                                                                                             |
| [Discord](https://docs.discord.com/developers/resources/message)                               | `THEORY_DISCORD_TOKEN`, `THEORY_DISCORD_CHANNEL`                                           | Bot avec accès au contenu et à l’historique d’un salon de dépôt dédié. Seuls les messages humains commençant par `!theory ` parmi les 100 derniers sont retenus |

Les jetons X et Discord sont fournis sans préfixe. Informer les membres du
salon du traitement avant de l’activer. Un dépôt Discord propose une lecture
à la rédaction. Demander séparément l’autorisation de publier.

### Fonctionnement et limites

Le serveur vérifie au démarrage puis toutes les quinze minutes si un nouveau
créneau de six heures UTC a commencé. Une clé unique en base réserve chaque
créneau à une seule instance. Une panne de plateforme laisse les autres sources
fonctionner. Le prochain essai a lieu au créneau suivant. Un bilan bloqué sur
`running` peut signaler une interruption. La première page de résultats seule
est examinée, sans rattrapage des créneaux manqués.

Les identifiants de publication évitent les doublons et excluent les sources
connues de toutes les versions du registre embarqué. Vérifier manuellement les
reprises entre plateformes. La file conserve lien, auteur, date et titre quand
disponible, sans texte des messages X ou Discord. Les pistes de plus de 28 jours
à la découverte sont ignorées, avec une limite de 24 h sur Reddit. Les mêmes
durées s’appliquent après insertion, dans tous les états, jusqu’au prochain
nettoyage. Les bilans expirent après 30 jours. Désactiver `THEORY_DISCOVERY`
et recréer le service arrête les appels externes. Le nettoyage local continue
tant que le serveur fonctionne.

Classer chaque piste dans « À rédiger » ou « Écartées ». Pour la publier,
vérifier le lien et l’attribution, reprendre la référence fournie par la file,
puis suivre la procédure du registre éditorial. Seule une fiche intégrée au
catalogue après revue peut apparaître dans les profils et le moteur de scores.

## P7 — Brouillons IA dans la file de revue

L’administration peut préparer un brouillon privé par piste dans
`/theory-inbox`. L’extrait vient du titre ou du texte saisi par la rédaction.
Relire la publication originale avant toute attribution. Le service ne
télécharge ni vidéo ni fil de discussion.

### Mise en service

1. Appliquer la migration `20261214000300_theory_analysis` depuis
   `packages/database` avec `prisma migrate deploy`, puis régénérer Prisma
   et reconstruire l’administration avec le catalogue du voyage.
2. Configurer `THEORY_OLLAMA_URL` avec l’adresse de base du serveur privé
   accessible depuis le conteneur admin, puis `THEORY_OLLAMA_MODEL`. Si le
   serveur exige un jeton, renseigner `THEORY_OLLAMA_TOKEN` sans préfixe.
   Les paramètres des autres applications restent indépendants.
3. Recréer le service et tester une piste à la demande. Fournir un résumé
   autorisé de 3 000 caractères maximum, sans données privées. Choisir
   un chapitre du voyage dans la limite de lecture de l’administration.
4. Activer éventuellement `THEORY_AI_AUTO=true` avec `THEORY_DISCOVERY=true`.
   À chaque passage du P6, cinq titres YouTube ou Reddit en attente au maximum
   sont analysés au dernier chapitre disponible, en commençant par les plus
   récents. Pour X et Discord, saisir un résumé autorisé à la demande.

### Interprétation et contrôle

La recherche par mots sélectionne au plus dix scènes sourcées du catalogue
et douze personnages mentionnés dont l’identité est déjà révélée. Les titres
et résumés des scènes sont en anglais. Des traductions ou des pseudonymes
peuvent empêcher une correspondance. Les textes de fans peuvent eux-mêmes
contenir des spoilers. La limite de chapitre filtre les archives et masque
les brouillons préparés au-delà de cette limite.

Ollama reçoit le texte et cette sélection. Il propose au plus trois hypothèses,
un moyen de les vérifier et jusqu’à quatre scènes par hypothèse. Les extraits
doivent se retrouver dans le texte fourni. Le serveur vérifie les identifiants
et recalcule la plausibilité avec le barème du registre. Seuls les indices
favorables et les objections comptent. Le contexte seul laisse le score vide.
Une même scène ne compte qu’une fois et le modèle ne peut ni confirmer ni
réfuter définitivement une théorie. Vérifier la pertinence des rapprochements
et les positions avant de préparer la fiche bilingue.

Un échec du modèle ou une réponse invalide conserve le brouillon précédent.
Si une scène citée change, relancer l’analyse pour obtenir un nouveau brouillon.
Effacer le brouillon empêche sa recréation automatique. La rédaction peut
toujours le régénérer à la demande sur une piste active. Les extraits et
interprétations expirent avec la piste. Aucune analyse ne modifie les scores
publics, les profils ou le classement.

## P8 — Analyse du contenu intégral

Dans `/theory-inbox`, ouvrir « Analyser le contenu intégral » sur une piste
active. Choisir le chapitre, vérifier le droit de traiter le contenu, puis
lancer l’analyse. Cette action est manuelle. Le passage programmé du P7 reste
limité aux titres. L’analyse intégrale utilise le même champ privé que le P7
et ne requiert aucune migration supplémentaire.

### Entrées et configuration

- Coller un texte ou importer un TXT, SRT ou VTT en UTF-8 de 1 Mo maximum.
  Le fichier est prioritaire sur le texte. Les repères des sous-titres sont
  retirés et le rapport identifie les passages par leur numéro.
- Pour une vidéo YouTube dont le compte peut modifier les sous-titres,
  définir `THEORY_YOUTUBE_OAUTH_TOKEN` avec un jeton OAuth valide autorisant
  [le téléchargement des pistes](https://developers.google.com/youtube/v3/docs/captions/download).
  Le bouton dédié lit la piste française disponible, puis anglaise, puis
  la première autre piste accessible. Renouveler le jeton à son expiration.
  La clé de recherche du P6 seule ne donne pas cet accès.
- Pour un média autorisé, définir `THEORY_WHISPER_URL` avec l’URL complète
  du point de transcription compatible avec `/v1/audio/transcriptions`,
  `THEORY_WHISPER_MODEL` (par défaut `whisper-1`) et si nécessaire
  `THEORY_WHISPER_TOKEN`. Le serveur envoie le fichier par formulaire
  multipart et attend une réponse JSON avec un champ `text`. Le modèle
  choisi doit accepter le format fourni. Taille maximale de 24 Mo en MP3,
  MP4, M4A, WAV, FLAC, OGG ou WebM. Délai maximal de trois minutes.
- Configurer Ollama comme au P7 et reconstruire l’administration avec le
  catalogue à jour. Recharger aussi Caddy pour les limites de dépôt. Le
  déploiement Compose déduit `THEORY_CONTEXT_ORIGIN` du domaine public.
  Le service admin doit pouvoir joindre `/theories/context` à cette origine.

### Traitement et limites

Après normalisation, un texte de plus de 60 000 caractères est refusé.
Le serveur couvre tout le texte par passages de 3 000 caractères maximum,
avec 200 caractères communs pour limiter les coupures. Chaque passage fournit
jusqu’à trois hypothèses. Ollama doit citer les arguments dans le passage
et rattacher ses comparaisons aux références des personnages concernés.
Les extraits identiques avec le même argument sont regroupés. Les formulations
différentes d’une même idée peuvent subsister.

Le dossier du Black Whale reçoit uniquement les identifiants des personnages
et le chapitre. Les positions correspondent à la dernière scène datée à
cette limite. Une position historique ne garantit aucune présence actuelle.
Les connaissances restent associées à leur observateur. Sous une limite
antérieure au dernier chapitre, seuls les usages datés de Nen sont retenus.
Au dernier chapitre, le catalogue ajoute les techniques attribuées et
leurs descriptions. Les comparaisons IA restent à vérifier et ne donnent
aucun point supplémentaire. Le score du P7 compte chaque scène une seule fois.

Une analyse intégrale à la fois peut tourner par processus admin. Utiliser
« Actualiser » pour suivre les passages. Le traitement en mémoire ne survit
pas au redémarrage du processus. Relancer en cas d’interruption. Si la piste
change ou expire ou si un passage échoue, aucun résultat partiel ne remplace
le brouillon précédent. Le fichier et la transcription intégrale ne sont pas
archivés par le site. Les extraits, références et commentaires retenus restent
dans le brouillon privé et expirent avec la piste. Vérifier la politique de
conservation des services configurés avant d’envoyer un contenu.

## P9 — Évaluation des prédictions

La page `/fr/theories/backtest` présente deux bilans au chapitre choisi.
La limite du lecteur reste prioritaire, y compris pour les scores enregistrés.

- La reconstitution historique utilise le premier score ouvert de chaque
  version dans le rejeu du P3. Le barème et le choix des indices sont ceux
  du catalogue actuel. Le seuil de spoilers ne garantit pas qu’une théorie
  avait déjà été publiée à cette date.
- Le bilan des prédictions enregistrées utilise uniquement les scores
  sauvegardés dans Git avant le chapitre du verdict. La révision, les
  hypothèses, les prérequis, le chapitre d’entrée et le lien de la source
  principale identifient la proposition. Une modification de l’empreinte
  exclut le score du bilan enregistré. Créer une nouvelle version pour
  modifier une hypothèse.

Une version compte une fois dans chaque bilan. Une confirmation vaut 1,
une réfutation vaut 0. Le premier chapitre de révélation du verdict fait
foi, même si la scène est antérieure. Le calcul exclut les verdicts retirés
ou inversés dès que la correction est visible. Une version remplacée ne
reçoit jamais le verdict de sa remplaçante.

Le score de Brier est la moyenne des carrés de l’écart entre le score
divisé par 100 et le résultat. Une prévision constante de 50 donne 0,25.
Une valeur plus faible indique une erreur moyenne plus faible. Les versions
sans score antérieur ne donnent aucun point de mesure. Le tableau indique
les effectifs car plusieurs fiches peuvent dépendre d’une même révélation.

La calibration expérimentale regroupe les prédictions enregistrées par
score initial. Pour un score S, avec N verdicts déjà connus pour ce score
dont V confirmations, l’estimation ajustée vaut `(10 × S + 100 × V) / (10 + N)`.
Le poids de dix observations est un choix de lissage. Sans résultat, le
score reste inchangé. Les deux valeurs sont enregistrées ensemble pour
mesurer leur erreur sur les mêmes cas futurs. Les scores éditoriaux du
registre restent indépendants de cette expérience.

### Enregistrer les nouvelles prédictions

Après mise à jour du catalogue et compilation des dépendances du web,
exécuter cette commande depuis la racine avant la prochaine révélation.

```sh
pnpm --filter @black-whale/web theories:freeze
```

La commande utilise le dernier chapitre du catalogue. Elle ignore les
versions déjà enregistrées, suspendues ou tranchées. Si de nouvelles
prévisions existent, ajouter le fichier JSON produit dans
`apps/web/src/lib/server/theories/forecasts/` à la PR du chapitre.
Un fichier existant ne peut pas être écrasé par la commande. L’historique
Git permet de vérifier l’antériorité des enregistrements. La compilation
ordinaire rejoue les scores sans enregistrer de nouvelles prévisions.

Au chapitre 420, 30 prévisions sont enregistrées. La réfutation de
`bw-024` au chapitre 405 porte sur une scène du 392. Aucun score n’avait
été reconstitué avant cette révélation. Elle compte comme abstention.

## P10 — Croiser les indices

Les 24 analyses bilingues de `fans/readings.ts` précisent la première
version des hypothèses concernées. Le moteur vérifie la scène principale,
les scènes complémentaires et la visibilité des pouvoirs. Le champ
`since` retarde une interprétation quand une condition est révélée plus
tard que le pouvoir. Le contexte antérieur reste visible entre-temps.

Par exemple, la proclamation de Benjamin au chapitre 413 ne suffit pas
pour évaluer `bw-062`. Le récit de la fuite de Zhang Lei au chapitre 417
apporte une objection. Les deux scènes forment un seul argument de −10
points. Les liens complémentaires sont consultables sur la fiche et dans
l’arène. Un indice peut appuyer une étape sans confirmer le dénouement.

Le P10 ajoute 22 scores et deux analyses neutres. 55 versions restent sans
score. Le barème éditorial est inchangé. Ces scores ne mesurent pas une
fréquence observée de réussite.

Pour ajouter des prévisions au même chapitre sans modifier le premier lot,
utiliser un suffixe inédit, par exemple `pnpm --filter @black-whale/web
theories:freeze --batch=p10`. Le fichier `420-p10.json` complète les huit
prévisions de `420.json`. Une version déjà enregistrée est ignorée à la
génération et tout doublon entre lots est rejeté à la lecture.

## Crédibilité des hypothèses décomposées (P10 après les croisements)

Le rejeu du chapitre 359 au chapitre 420 recalcule les 352 hypothèses de
139 fiches avec les seules lectures visibles au chapitre demandé. Cette section
actualise les résultats historiques des étapes précédentes. Les points sont
une convention éditoriale. Ils ne mesurent pas une fréquence de réussite.

- **P6.** La lecture du manga donne 75 pour une hypothèse étayée, 50 pour une
  piste indécidable ou 15 pour une piste contredite. Les valeurs 0 et 100
  restent réservées aux verdicts décisifs du registre.
- **P7.** Chaque version datée de l’objection reçoit un classement dans
  `credibility/objections.ts`, dans le même ordre que les lectures. Une limite
  de portée coûte 0, une explication concurrente 5 et un obstacle concret 10.
  Une contradiction du manga ne reçoit pas une deuxième pénalité.
- **P8.** Une condition exclue plafonne la note à 35. Cela laisse ouverte
  une variante de la théorie. Une présence compatible, un trajet incertain
  et une question hors du champ du modèle conservent la note.
- **P9.** Un seul renfort peut apporter 3 points. Il faut une autre URL de
  source, aucune référence de chapitre commune, une lecture étayée et une
  note supérieure à 50 après plafonnement par les prérequis, avant bonus.
  Ces filtres limitent le risque de double compte sans garantir l’indépendance.
  Les doublons et incompatibilités conditionnelles ne modifient pas les notes.
  La contradiction entre deux scénarios ne permet pas de choisir le vrai.
  Les prérequis orientés plafonnent ensuite la note à celle du plus faible.
  Un cycle de dépendances bloque le calcul. Les renforts ne se propagent pas.

Le fichier `credibility/focus.ts` identifie ce que la proposition centrale
exige. On prend le minimum des conditions nécessaires ou le maximum des
branches alternatives. Par exemple, la thèse centrale de BW-090 porte sur
l’identité de Halkenburg. Un garde de substitution ou une diversion volontaire
du prince sont évalués séparément. La présence d’un signal tardif n’élimine
pas tous les scénarios de transfert.

Pour une théorie ouverte, on arrondit la moyenne de la note centrale et du
bilan des scènes du registre. Si un seul des deux existe, il est conservé.
Les verdicts décisifs et les conflits de preuves restent prioritaires.
Les conditions entre théories s’appliquent en dernier. Les fiches donnent
le détail du calcul dans la langue du lecteur. Chaque nouvelle version
éditoriale doit être évaluée séparément.

Au chapitre 420, 108 théories obtiennent leur première note numérique.
Parmi les 31 déjà notées, 13 montent, 15 baissent et 3 restent stables.
Le lot `420-credibility-p10.json` complète les 30 prévisions conservées
sans les réécrire. La reconstitution de BW-024 donne 45 au chapitre 400,
puis 0 à la révélation du chapitre 405. Aucune prévision de cette fiche
n’avait été enregistrée avant la révélation. Son résultat rétrospectif
ne permet donc pas de mesurer une performance prédictive en conditions réelles.

## P11 — Distinguer les hypothèses indécidables

Le [comparatif P10 et P11 au chapitre 420](theory-credibility-p11-420.md)
recense chaque note avant et après le changement de barème. Les prévisions
déjà enregistrées restent inchangées. Le rejeu rétrospectif applique le
nouveau barème à chaque chapitre, uniquement avec les lectures alors visibles.

P11 s’applique à toutes les lectures indécidables, quelle que soit leur note
antérieure. Les 344 évaluations datées couvrent 309 hypothèses encore
indécidables au chapitre 420 et les lectures antérieures du catalogue.
Chaque entrée de `credibility/profiles.ts` correspond à un identifiant
d’hypothèse et aux références de la lecture P6 dans leur ordre d’origine.
Pour une nouvelle lecture, revoir le profil et l’objection en même temps.
Le test de couverture refuse une clé absente, orpheline ou ambiguë.

### Comment noter une lecture

Choisir une seule catégorie pour l’indice le plus informatif de la lecture.
Le nombre de chapitres, la popularité de la source et le nombre de liens
entre fiches ne rapportent aucun point.

| Indice               | Points | Critère                                                                                                                                              |
| -------------------- | -----: | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Aucun indice propre  |     −4 | Aucune trace du lien précis, par exemple la filiation de Tserriednich dans BW-012.                                                                   |
| Contexte             |      0 | La scène situe les personnages sans favoriser cette explication.                                                                                     |
| Précédent comparable |     +2 | Un cas analogue montre le mécanisme dans une autre situation.                                                                                        |
| Étape observée       |     +5 | Une partie vérifiable du scénario se réalise, comme le premier accès de Belerainte au cours dans BW-005.                                             |
| Indice ciblé         |     +7 | Un détail précis favorise cette lecture tout en admettant une autre explication, comme la pensée de Kalluto pendant le combat de Feitan dans BW-112. |

Estimer ensuite ce qu’il faut supposer en plus de la proposition elle-même.
Aucune étape supplémentaire coûte 0, une étape coûte 3 et plusieurs coûtent 6. On ne pénalise pas la seule absence de conclusion. Par exemple, pour
attribuer à Pariston la direction du massacre dans BW-133, il faudrait
expliquer comment il donne ses instructions à la Brigade et pourquoi elle
les exécute. Le calcul donne 50 − 4 − 6 − 5 = 35, objection P7 comprise.

Le plafond spatial P8, le renfort indépendant et les prérequis P9 sont
appliqués ensuite selon les règles P10. Une lecture étayée ou contredite
ne reçoit aucun ajustement local P11. Son score peut néanmoins évoluer
si un prérequis change. Pour BW-112, l’identité du frère passe de 45 à
52 et relève à 52 le plafond de la piste sur le recrutement de Kalluto.

Les notes demeurent éditoriales et ne constituent pas une estimation
statistique. Le rejeu de BW-024 passe à 50 au chapitre 400 et reste à
0 au chapitre 405. Aucune prévision antérieure n’est créée par ce rejeu.
