# P15 · Validation prospective des hypothèses individuelles

Au chapitre 420, les 139 théories comprennent 352 hypothèses distinctes. Le suivi des 138 prévisions de théories reste indépendant. Au départ, aucun verdict postérieur au chapitre 420 ne permet de calculer une erreur prospective.

| Lecture au chapitre 420 | Hypothèses | Notes modifiées dans la variante P13 |
| ----------------------- | ---------: | -----------------------------------: |
| Indécidable             |        309 |                                  279 |
| Étayée                  |         40 |                                    1 |
| Contredite              |          3 |                                    0 |
| Ensemble                |        352 |                                  280 |

Le bilan principal concerne les 309 cas indécidables. Les 43 autres servent à vérifier la stabilité des lectures antérieures. Un fait déjà connu ne vaut aucun point prospectif. Une hypothèse qui ne reçoit jamais de preuve nouvelle reste en attente, même si sa théorie a déjà un verdict. Les résultats d’ensemble sont descriptifs. Des hypothèses concurrentes ou apparentées ne sont pas des observations indépendantes.

## Cohorte et barème

Le fichier `atomic-420.json` contient pour chaque hypothèse son identifiant, sa théorie, son statut initial, ses deux notes et une empreinte de la source, du rattachement, du chapitre de disponibilité, du texte et du critère en français et en anglais. Le registre complet est protégé par une seconde empreinte. Les tests reproduisent les notes à partir des 352 évaluations archivées. Les calculs en production relisent le registre figé.

La variante P13 utilise les événements et mécanismes de l’échantillon historique. Pour chaque note initiale, on retient une observation par chapitre de verdict, dans l’ordre des lectures. Pour une note s avec k confirmations sur n précédents, la variante vaut (10 × s + 100 × k) / (10 + n). Sans précédent, les notes restent identiques. Les 72 hypothèses concernées participent au bilan général. Le rapport fournit aussi l’erreur sur les seules notes différentes.

## Enregistrer une révélation

1. Intégrer la scène décisive au catalogue des événements sourcés du chapitre de révélation. Reprendre le critère individuel affiché dans la section des hypothèses de `/theories/backtest`.
2. Dans `atomicDecisions.ts`, ajouter une entrée avec l’identifiant exact, le chapitre supérieur à 420, l’identifiant de la scène, le verdict et une justification bilingue. Utiliser `confirmed` ou `refuted` uniquement pour un résultat décisif. Une simple lecture P6 et un changement de note ne déclenchent rien. Une révélation sur une scène passée doit citer le nouvel événement établissant le fait.
3. En cas de retrait, ajouter une entrée `withdrawn` datée et sourcée. Conserver les entrées précédentes. Un retrait ou des verdicts opposés écartent le cas à partir de leur apparition. Des confirmations répétées comptent une seule fois. Une définition modifiée, une version absente ou remplacée avant le verdict reste dans le dénominateur avec un motif d’exclusion.
4. La construction web régénère `theory-atomic-prospective.json` à côté du rapport P14. Pour reproduire cette étape depuis `apps/web`, exécuter `node scripts/build-theory-history.mjs`. La page recalcule les décisions visibles au plafond anti-spoilers du lecteur. Elle masque la cohorte avant le chapitre 420.

Pour chaque groupe, les effectifs évalués, exclus et en attente doivent s’additionner au total initial. Le Brier compare les deux notes sur les mêmes verdicts et reste indéfini tant que le groupe n’a aucun résultat. La collecte des preuves relève du travail éditorial. Aucun score public ne change automatiquement.
