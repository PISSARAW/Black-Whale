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
contrats de Reconstruction avec le web. Le P0 prépare les preuves sans
calculer de positions intermédiaires ni réécrire les présences de la carte.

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

| presenceKind          | Interprétation                                         |
| --------------------- | ------------------------------------------------------ |
| SIGHTING              | Observation à un événement, sans fin déclarée          |
| CONTINUOUS            | Présence attestée jusqu’à une borne inclusive déclarée |
| UNSPECIFIED ou absent | Étape à revoir, aucune preuve de continuité            |

Une fin calculée par relais ne prouve aucune continuité. Le compilateur
conserve les anciens intervalles pour la carte. Pour le World Model, fournir
la qualification de l’étape depuis le catalogue avec la preuve correspondante.
Une fois convertie, la borne de fin d’un intervalle est exclusive.
