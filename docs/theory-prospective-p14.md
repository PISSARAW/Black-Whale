# P14 · Validation prospective du chapitre 420

La cohorte est fermée aux 138 prévisions du chapitre 420. Au départ, 138 sont en attente, aucune n’est écartée et aucune n’a de verdict évaluable. Le Brier est donc indéfini. BW-024, déjà tranchée, reste dans le bilan rétrospectif.

## Comparaison fixée avant les nouveaux verdicts

La première série utilise les notes réellement enregistrées dans les trois fichiers du chapitre 420. Leur empreinte commune couvre les identifiants, versions, signatures, chapitres, notes, ajustements enregistrés et effectifs d’apprentissage. Une modification, suppression ou insertion dans cette cohorte fait échouer la génération. Les nouveaux lots des chapitres suivants restent dans le registre général.

La seconde série, expérimentale, est définie en P14 à partir de P13. Elle ne modifie aucun fichier de prévisions. Le champ « ajusté » du registre général conserve sa signification d’origine. Pour ces 138 entrées il est identique à la note initiale.

|        Note initiale | Prévisions | Confirmations P13 / précédents | Variante sur 100 |
| -------------------: | ---------: | -----------------------------: | ---------------: |
|                   35 |          1 |                          0 / 3 |          26,9231 |
|                   45 |         86 |                          1 / 2 |          45,8333 |
|                   50 |          3 |                          2 / 3 |          53,8462 |
| 40, 48, 60, 70 ou 75 |         48 |                          Aucun |        Inchangée |

La variante utilise (10 × note initiale + 100 × confirmations) / (10 + précédents), sans arrondi avant le calcul des erreurs. Les précédents sont les hypothèses historiques de P13 à note identique, hors paris narratifs et avec une seule observation par chapitre de verdict. Ces coefficients restent fixes même si le corpus historique s’enrichit ensuite. Le transfert des hypothèses isolées aux théories complètes est lui-même une hypothèse à tester.

## À chaque nouveau chapitre

1. Intégrer le chapitre et ses scènes dans les données du site. Pour une révélation décisive, rattacher la citation à la version et à la proposition concernées dans le moteur de preuves. Employer `confirm` ou `refute` uniquement si la proposition est tranchée. Si une nouvelle révélation explique une scène ancienne, préciser `since` au chapitre de la révélation et conserver la scène originale. Un simple ajout de chapitre ne suffit pas à reconnaître un verdict.
2. La construction web lance déjà `node scripts/build-theory-history.mjs` depuis `apps/web`. Cette commande régénère aussi `theory-prospective.json` dans le répertoire de sortie. Le rapport porte sur le dernier chapitre intégré. Il n’est pas destiné à une diffusion statique sans plafond anti-spoilers. La page `/theories/backtest` recalcule le bilan au chapitre accessible au lecteur et masque toute la cohorte avant 420.
3. Vérifier les exclusions et les sources. Un verdict confirmé ou réfuté compte une fois, au premier chapitre strictement postérieur à 420 où il devient visible, avec une preuve décisive de même sens. Une version remplacée avant résolution, absente ou modifiée, un conflit, une preuve manquante, un verdict rétroactif ou révisé restent visibles dans les exclusions. Un retrait ultérieur annule le résultat à partir de ce retrait. Une nouvelle version ne récupère pas l’ancienne note.
4. Comparer les erreurs de Brier sur les mêmes verdicts disponibles. Le bilan principal inclut toutes les prévisions évaluables. Un bilan secondaire isole les 90 notes différentes. Le repère constant à 50/100 vaut 0,25. La somme des cas évalués, en attente et écartés doit toujours valoir 138.

La validation dépend des preuves éditoriales et de l’historique des chapitres. Elle ne surveille pas les publications externes. Le rapport est recalculable depuis la révision Git des données. Des hypothèses liées peuvent partager une révélation et les cas qui se résolvent tôt peuvent différer de ceux qui restent ouverts. Le bilan ne déclenche aucun changement automatique du barème.
