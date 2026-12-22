# P16 · Détection des dossiers à réévaluer

La construction web analyse les chapitres intégrés au catalogue à partir du chapitre 420. La commande existante `node scripts/build-theory-history.mjs`, exécutée depuis `apps/web`, produit aussi `theory-review-queue.json` dans le répertoire de sortie. Chaque chapitre a sa liste, même quand plusieurs chapitres arrivent en même temps. Le calcul est reproductible et ne dépend pas du rapport précédent. La commande d’enregistrement des prévisions reste indépendante.

La section « À réévaluer » de `/theories/backtest` affiche le chapitre choisi, dans la limite du plafond anti-spoilers. Le serveur ne renvoie aucune liste avant le chapitre 420. Le fichier complet du build contient tous les chapitres traités et ne doit pas servir de réponse publique sans filtrage.

## Lire la liste

| Priorité | Déclencheur                                                                                                | Vérification                                                                                             |
| -------- | ---------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| 1        | Événement du World Model cité dans le test, lecture ou décision datée, variation des preuves ou de la note | Examiner le changement dans le dossier. Une mise à jour éditoriale peut avoir déjà eu lieu.              |
| 2        | Personnages réunis dans une même scène ou termes caractéristiques communs                                  | Relire la scène et le critère individuel. Vérifier les identités, les conditions et le sens des actions. |
| 3        | Dépendance ou autre relation avec une hypothèse signalée                                                   | Vérifier si le raisonnement est affecté. Le signal s’arrête après un seul lien.                          |

Une théorie apparaît une fois, à sa priorité la plus élevée. Les hypothèses signalées gardent leurs propres motifs. Une scène concernant la théorie peut ne justifier aucun signal individuel. Une dépendance est parcourue depuis le prérequis vers la proposition qui en dépend. Les conflits, équivalences et renforcements sont examinés dans les deux sens.

## Portée et limites

- Le traitement utilise les scènes de la chronologie, les événements dont la référence correspond au chapitre et les faits clés. Le descriptif sert de recours si aucune scène n’est disponible. Les personnages de deux scènes distinctes ne sont pas réunis artificiellement.
- Les rapprochements lexicaux emploient le texte anglais du catalogue. Ils recherchent notamment un terme discriminant avec un acteur pertinent ou plusieurs termes communs. Les titres de scènes conservent la langue du catalogue. Un nom seul ne suffit pas. Les synonymes, négations, pronoms et identités masquées peuvent provoquer des omissions ou de fausses alertes.
- Le déclencheur est l’intégration des données dans la construction web. Il n’y a ni collecte du manga sur Internet ni envoi de notifications. Le rapport est une aide à la relecture. Il ne modifie ni les citations ni les prévisions ni les verdicts. Pour conclure, renseigner séparément les preuves P14 ou les décisions individuelles P15.

## Contrôle sur le chapitre 420

Sur 139 théories et 352 hypothèses examinées, le rejeu signale 23 théories et 41 hypothèses. Quatorze théories relèvent de la première priorité, quatre de la deuxième et cinq de la troisième. Ce volume inclut des rapprochements indirects et des analyses déjà mises à jour. Il ne mesure pas la précision du détecteur.
