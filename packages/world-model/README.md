---
titre: World Model
etage: 2
couvre:
  - packages/world-model/**
depend-de: [01-le-canon, 02-le-temps]
revu-le: 2026-12-14
empreinte: pending
decisions: []
---

# World Model du Black Whale

Le package expose des fonctions pures via `packages/world-model/src/index.ts`. Il partage les
contrats de Reconstruction avec le web. Sur la carte, le filtre « Reconstruire les positions » affiche une projection
distincte des présences historiques, réservée au lecteur. Le paramètre
`positions=world` active la projection pour un lien partagé.

## Préparer une lecture

1. Définir `targetEventId` et le dernier chapitre autorisé par le profil.
   Utiliser le chapitre cible comme plafond pour une lecture prospective.
2. Passer le journal brut à `buildWorldTimeline`. Une heure connue plus tard
   exige `timeRevealedAtChapter`. Les bornes sont recalculées après filtrage.
   Utiliser `worldCacheKey` dans un cache propre à la révision du catalogue.
3. Filtrer les valeurs, identités et références selon le même plafond avant
   de créer une assertion avec `assertionFromClaim`. Son chapitre de révélation
   doit couvrir toutes les sources et toute borne utilisée.
4. Appeler `assertionAppliesAt` avec l’ordinal canonique de l’événement cible.
   L’indice du tableau filtré ne constitue pas un ordinal canonique.
5. Construire le graphe avec `buildEvidenceGraph` et le même plafond. Chaque
   feuille doit être sourcée. Une dépendance indisponible ou circulaire
   invalide le graphe. `explain` déduplique les preuves. `invalidatedBy`
   liste les assertions à retirer avant de reconstruire le graphe.

## Qualifier les étapes de trajet

Pour auditer le catalogue éditorial complet depuis la racine du dépôt, exécuter

```sh
pnpm --filter @black-whale/contracts build
pnpm --filter @black-whale/canon-compiler --silent audit:trajectories
```

Le rapport JSON contient des spoilers. Il reste réservé à l’édition.

| presenceKind          | Interprétation                                                        |
| --------------------- | --------------------------------------------------------------------- |
| SIGHTING              | Observation à un événement précis, fin éventuelle réservée à la carte |
| CONTINUOUS            | Présence attestée jusqu’à une borne inclusive déclarée                |
| UNSPECIFIED ou absent | Étape à revoir, aucune preuve de continuité                           |

Une fin calculée par relais ne prouve aucune continuité. Le compilateur
conserve les anciens intervalles pour la carte. Pour le World Model, fournir
la qualification de l’étape depuis le catalogue avec la preuve correspondante.
Une fois convertie, la borne de fin d’un intervalle est exclusive.

## Calculer une position

Appeler `positionAt` avec la chronologie filtrée et les observations d’un seul
corps. La durée maximale admise par défaut est de cinq minutes du récit.
Ce seuil éditorial configurable avec `maxGapHours` reste à calibrer. La borne
haute du temps écoulé doit respecter ce seuil, même si les heures sont imprécises.

- Une observation directe prévaut sur un indice. Deux lieux attestés au même
  événement produisent une contradiction. Une rupture interrompt le calcul.
- Une observation récente donne une position possible. Deux observations
  au même endroit encadrant la cible donnent une position probable.
- Si le délai est trop long ou non borné, la dernière position reste historique.
  Un retour en arrière hors horloge sépare les séquences du voyage.
- Après retrait d’une source, recalculer à partir des observations restantes.

La projection utilise les scènes localisées reliées par `worldEventId` ou par
titre identique dans le même chapitre et les étapes explicitement qualifiées.
Elle écarte les corps masqués et les clones. Aucune hypothèse ne devient une
preuve pour une autre scène. Les liens du cours de Nen aux chapitres 369 et
370 servent de cas de référence au changement de limite de lecture.

## P2 — Trajets à bord

Dans la carte en mode lecteur, ouvrir les filtres puis « Étudier un trajet ».
Choisir le départ, l’arrivée et éventuellement une scène antérieure pour
comparer le trajet au temps disponible. Chaque étape permet de retrouver
le lieu sur la carte.

- `buildTopology` relie les espaces visibles par les ouvertures et les liaisons
  physiques du plan. Avec une limite de lecture, les références sans chapitre
  exploitable sont écartées. Le plan reste incomplet.
- `routeBetween` cherche un trajet et teste les détours. Sur la carte,
  `inspectJourney` limite les passages obligés aux chemins représentés.
  Une connexion manquante laisse le résultat indéterminé.
- `travelWindows` borne le temps disponible à partir de l’horloge du récit.
  Les passages acceptent des durées minimales et maximales en secondes.
  Aucune durée de marche n’est déduite des dimensions du dessin.
- `resolveBodyIdentities` utilise l’état visible à la scène sélectionnée.
  Un masque, une imitation ou une conscience déplacée peuvent empêcher
  l’attribution de la position au corps d’origine.
- `nenTransits` distingue capacité connue, activation et traversée attestée.
  Les cinq entrées vérifiées dans `packages/world-model/src/nen.ts` dépendent de la visibilité
  de la capacité et de la scène. Seule une traversée reliée à l’horloge
  interrompt la continuité du voyageur. À la scène de l’isolement de la
  chambre 1013, une fois la capacité révélée, la sortie reste possible
  et l’entrée ordinaire ne rejoint plus les occupants.

Un trajet proposé ne crée aucune observation ni présence canonique.

## P3 — Rencontres, alibis et information

Depuis la recherche du site, essayer les questions suivantes.

- « Position reconstruite de Furykov au chapitre 369 » relie la position
  probable aux deux observations qui encadrent la scène.
- « Kurapika et Loberry ont-ils pu se croiser au chapitre 369 ? » compare
  les deux présences à chaque scène sourcée. Une coprésence attestée ne
  prouve ni conversation ni transmission d’information.
- « Alibi de Kurapika en chambre 1014 au chapitre 369 » compare le lieu
  proposé aux observations de cette scène. La proposition reste extérieure
  aux preuves. La contradiction éventuelle porte sur cet instant seulement.
- « Théorie Furykov a rencontré Loberry au chapitre 369 » teste uniquement
  la compatibilité spatiale de la rencontre. Aucun score numérique n’est attribué.
- « Accès du couloir devant la chambre 1009 à la chambre 1009 au chapitre 363 »
  interroge le plan disponible à cette date. Une connexion physique ne
  garantit ni autorisation ni durée. Les chambres royales 1001 à 1014 et
  leurs couloirs sont les points de départ et d’arrivée pris en charge.
- « Trajectoire de Kurapika entre 360 et 365 » énumère les étapes du catalogue.
- « Que sait Borksen au chapitre 409 ? » distingue notamment la déduction
  de l’observation et des propos rapportés. La recherche respecte l’intervalle
  demandé. Sans borne de début, elle inclut les faits antérieurs visibles.

Les identités soumises au moteur doivent être résolues avant la comparaison.
La recherche lit les attributions nominatives du catalogue. Elle ne simule
pas les changements de corps. Deux scènes différentes à la même heure
arrondie ne suffisent pas à établir une simultanéité. Le moteur
`interventionWindow` tient compte des trajets avant et après l’intervention
et de sa durée. Les bornes de déplacement restent à documenter pour le navire.

`informationAt` conserve séparément la date d’acquisition et la date de
révélation. Une correction tardive ne modifie pas une lecture antérieure.
Un destinataire explicite reçoit un témoignage, une occasion d’écouter
reste une possibilité. Un fait réservé au lecteur ou attribué à un groupe
ne se propage jamais automatiquement aux individus.

## P4 — États des personnages

Pour lire un état dans la recherche, demander « État de Borksen au chapitre 410 »,
« Mission de Furykov au chapitre 369 » ou « Sandra est-elle morte au chapitre 369 ? ».
La recherche examine la dernière scène du voyage publiée au plus tard au chapitre
demandé. Les liens indiquent le chapitre de la preuve, parfois antérieur.
Une plage explicite restreint aussi les sources affichées.

Sur la carte, le panneau des filtres donne les états du point de vue du lecteur
à la scène sélectionnée. Le filtre de position conserve son propre calcul.
Dans le rapport final de l’enquête des onze secondes, le volet du lecteur
est fixé au chapitre 370. Il ne débloque aucun indice du joueur.

### Persistance

| État                                      | Traitement après la scène                                                                                |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Position                                  | Utiliser `positionAt` avec les observations et l’horloge du voyage.                                      |
| Santé, conscience, possession, Nen        | Garder la dernière observation comme historique.                                                         |
| Vie                                       | Maintenir un décès attesté. Une observation de vie ultérieure sans correction explicite crée un conflit. |
| Mission, alliance, autorité, connaissance | Présumer le maintien de chaque fait indépendant, en indiquant son origine.                               |
| Identité                                  | Distinguer identité durable et apparence momentanée.                                                     |
| Intention, accès, communication           | Conserver la déclaration, l’autorisation ou le contact dans son contexte historique.                     |

`statesAt` regroupe les preuves par sujet, type et clé. Une borne de fin connue
est exclusive. Une rupture interrompt la projection. Une révision recalcule les
résultats à partir des sources restantes. Les états contradictoires conservent
leurs références sans choisir une valeur. Une conclusion dérivée ne peut pas
servir d’observation pour les scènes suivantes.

Les adaptateurs corporels et sociaux utilisent des scènes sélectionnées et
vérifiées. La couverture reste partielle. Les connaissances utilisent les
attributions des guides de lecture. Un témoignage reste attribué à sa source.
La mort du corps d’origine de Halkenburg ne permet pas de déduire la disparition
de sa conscience. De même, une capacité post mortem ne rétablit pas la vie de
son propriétaire.

## P5 — Couverture et vérification des positions

La page `/fr/archive-coverage` compte les personnages documentés pour chaque
type d’état dans la limite de lecture choisie. Un même personnage peut figurer
dans plusieurs catégories. Seules les positions font l’objet du test de fiabilité.

Pour chaque couple personnage et événement dont le lieu est explicite et
identique dans les deux lectures, `compareHiddenPosition` masque les indices
de ce couple et toute observation partageant une de ses sources. Les conflits
sont écartés. Le serveur reconstruit d’abord la chronologie avec les seules
scènes déjà publiées jusqu’à cet événement, puis recommence avec le recul
autorisé par le lecteur. Une réponse possible ou probable doit retrouver
exactement le lieu observé. Une dernière position connue compte comme une abstention.

| Mesure au chapitre 420                     |  P4 |  P5 |
| ------------------------------------------ | --: | --: |
| Personnages avec un état sur 220 visibles  |  61 | 128 |
| Personnages avec position documentée       |  53 | 125 |
| Positions documentées                      | 117 | 302 |
| Positions testables dans les deux lectures | 115 | 289 |
| Réponses exactes dans chaque lecture       |   9 |  26 |
| Erreurs dans chaque lecture                |   0 |   0 |
| Abstentions dans chaque lecture            | 106 | 263 |
| Réponses probables avec recul              |   4 |   8 |

Le moteur propose un lieu dans 9,0 % des essais P5. Les 26 réponses exactes
proviennent de scènes sélectionnées et parfois partagées entre plusieurs
personnages. Cet échantillon ne permet pas d’attribuer une probabilité de
réussite à une nouvelle déduction. Le test vérifie un lieu à un instant donné.
Il ne peut exclure un aller-retour entre deux observations.
