# P19 · Réévaluation des hypothèses par le World Model

La construction web produit `theory-world-review.json` avec une entrée par hypothèse visible et par chapitre intégré à partir du 420. La page `/theories/backtest` présente les totaux et les contrôles associés aux alertes du chapitre choisi. Le fichier intégral inclut les chapitres ultérieurs et reste réservé au serveur.

## Interpréter le bilan

Au chapitre 420, les 352 identifiants disposent chacun d’une règle. Le moteur rejoue les contrôles à chaque publication et compare le résultat au chapitre intégré précédent. Un changement de faisabilité, d’horaire, de rencontre vérifiée ou d’effet sur le score ouvre une alerte même quand la note finale reste identique.

| Portée             | Nombre | Traitement                                                                                                                  |
| ------------------ | -----: | --------------------------------------------------------------------------------------------------------------------------- |
| Test direct        |     99 | Vérifier les rencontres, positions, trajets, passages de Nen, durées et ordres temporels.                                   |
| Données manquantes |     72 | Signaler les observations pertinentes. Attendre les repères nécessaires au test.                                            |
| Hors périmètre     |    181 | Signaler les observations pertinentes sans déduire une filiation, une intention ou une règle de Nen à partir des positions. |

Les 99 tests directs comprennent 68 contrôles sur des scènes déterminées et 31 recherches de rencontres. Parmi ces dernières, huit déclenchent seulement une vérification, 21 peuvent fournir du contexte et deux un indice partiel. Une rencontre ne relève le niveau de preuve que si le niveau précédent est plus faible, la lecture est antérieure et l’hypothèse reste indécidable. Le moteur exige des observations explicites, datées et confirmées dans la même chambre royale à un événement sourcé. Une répétition ne cumule aucun point. Un titre d’événement associé à une présence vérifiée peut appeler une lecture humaine sans déclencher de verdict.

## Lire les scores

Le champ `neutral` donne la note recalculée sans les effets du World Model, à preuves éditoriales et décisions identiques. Le champ `impact` vaut `score` moins `neutral`. Le moteur rejoue les dépendances dans les deux calculs. Cette différence mesure l’effet du modèle au chapitre choisi, indépendamment de la variation depuis le chapitre précédent.

Au 420, 49 conditions sont compatibles, deux exclues et 48 indéterminées. Les exclusions plafonnent BW-035 (accès) et BW-090 (relais) à 35. Le prérequis d’accès plafonne aussi BW-035 (déclenchement) à 35. Les écarts respectifs sont de −10, −9 et −7 points. Aucun de ces écarts ne constitue une nouvelle pénalité à appliquer à la prochaine publication.

Pour ajouter un test, associer son identifiant à un contrôle dans `feasibility/plans.ts`. Une recherche de rencontre exige aussi une politique explicite dans `feasibility/policy.ts`. Les contrôles de couverture refusent une hypothèse sans règle. Les décisions individuelles validées et les registres de prévisions restent prioritaires.
