# P21 · Vérification des hypothèses non spatiales

Au chapitre 420, les 352 hypothèses ont chacune un test. Les 181 règles ajoutées couvrent le passé (59), le Nen (49), les intentions et connaissances (28), la filiation (20), les institutions (13), la narration et le dessin (8) et les consciences (4).

| Tests                | Compatibles | Exclus | Indéterminés |
| -------------------- | ----------: | -----: | -----------: |
| 171 tests antérieurs |          52 |      3 |          116 |
| 181 nouveaux tests   |           4 |      1 |          176 |
| Ensemble             |          56 |      4 |          292 |

Dans le bilan de la file de réévaluation, `gap` compte désormais **tous** les tests indéterminés. Dans P20, ce compteur ne couvrait que les 72 mesures ajoutées lors de cette phase.

## Ce que les cinq résultats permettent de dire

- BW-133, ch. 341. La durée de l'interdiction visant Beyond est liée à la vie d'Isaac. Cela ne démontre aucun complot.
- BW-137, ch. 368. Trois heures correspondent à 10 800 secondes et 450 jours à 10 800 heures. Les chiffres arrondis sont compatibles avec le coût annoncé.
- BW-058, ch. 401. Longhi ignore la cible précise du sort. Les autres conditions du contrat restent à examiner séparément.
- BW-029, ch. 408. Au niveau 100, un nouveau foyer peut former son propre groupe. Le plafond local subsiste.
- BW-031, ch. 413. Le raisonnement montré de Benjamin repose sur la secousse et les précédents de Shikaku et Vict. Le test exclut la marque de la paume comme explication de cette déduction.

Sept autres tests ont des observations partielles. Les 169 restants n'ont encore aucune valeur exploitable dans le registre structuré. Des commentaires et références peuvent déjà exister dans leur analyse éditoriale.

## À chaque chapitre

1. Dans le dossier `apps/web/src/lib/server/theories/feasibility`, consulter les comparaisons de `canonQueries.ts` et `historyQueries.ts`. Un même champ peut servir à plusieurs hypothèses concurrentes. Vérifier l'acteur, l'épisode, l'unité et le sens des valeurs avant de les associer.
2. Renseigner les faits explicites dans `measurements.ts` avec l'identifiant d'événement et le chapitre sourcé. Pour un passage sans événement correspondant, utiliser le chapitre de révélation dans `canonIndex.ts`. Laisser les valeurs inconnues absentes. Une mention, une ressemblance ou une intention supposée ne constitue pas un fait établi. Le codage des passages reste éditorial.
3. Depuis `apps/web`, exécuter `node scripts/build-theory-history.mjs`. Inspecter dans `theory-world-review.json` les entrées de type `canon`, leurs sources, valeurs, prérequis, conflits et lacunes. Une modification déclenche la réévaluation même à score constant.

Les prérequis doivent être observés avant de tester le scénario. Les faits contradictoires suspendent le résultat. Une condition nécessaire démentie suffit à exclure une conjonction. Par exemple, une filiation confirmée avec Beyond réfute la négation globale, tandis que quatorze exclusions documentées sont nécessaires pour la rendre compatible.

Une compatibilité ne confirme pas une prévision. Une exclusion suit le plafond existant de 35 points, sous réserve des décisions explicites. Le rejeu au chapitre 420 conserve les scores et les deux séries de prévisions de P20. Les scénarios fictifs de `canon.test.ts` restent isolés du catalogue.
