# P20 · Vérifications du World Model

Au chapitre 420, 171 des 352 hypothèses ont un test exécutable, dont 72 ajoutées en P20. Les 181 autres sortent du périmètre du modèle spatial et temporel. Un test compatible indique seulement que les conditions examinées sont réunies.

| Périmètre          | Compatibles | Exclues | Indéterminées |
| ------------------ | ----------: | ------: | ------------: |
| 72 nouveaux tests  |           3 |       1 |            68 |
| 171 tests au total |          52 |       3 |           116 |

Les 72 règles exploitent 41 événements distincts. Chaque règle dispose d'au moins une observation sourcée. Les 68 cas ouverts attendent des informations supplémentaires ou la réalisation d'un scénario.

- BW-132 couvre deux conditions distinctes. La vision dure dix secondes. Le rayon de 36 mètres depuis le point d'activation reste une estimation du prince.
- BW-014 concerne la substitution en chambre 1014. Oito identifie son neveu. Cette observation ne localise pas Woble.
- BW-062 requiert des interventions simultanées. Benjamin intervient chez Camilla puis chez Tserriednich. Cette succession exclut la simultanéité des interventions sans établir l'heure du dernier rapport de localisation ni celle des ordres.

Le rejeu conserve l'historique des scores et les deux séries de prévisions de P19. Le score de l'hypothèse BW-062 concernée était déjà inférieur au plafond.

## Ajouter une observation

1. Vérifier la scène et sa source dans `data/events/events.json`. Dans `apps/web/src/lib/server/theories/feasibility/measurements.ts`, associer la valeur à l'identifiant exact de l'événement et à son chapitre de révélation.
2. Reprendre le champ utilisé dans `queries.ts` ou `voyageQueries.ts`. Vérifier l'unité, le repère temporel, l'acteur et l'épisode. Utiliser des champs distincts pour deux épisodes différents. L'encodage des faits reste éditorial.
3. Vérifier la limite de lecture avant et après la révélation. Les prérequis `when` doivent tous être satisfaits. Une condition nécessaire de `test` démentie suffit à exclure la conjonction. Une valeur contradictoire suspend le verdict. Une valeur absente ne vaut jamais zéro.
4. Depuis `apps/web`, lancer `node scripts/build-theory-history.mjs`. Inspecter dans `theory-world-review.json` les événements de `feasibility.anchors` et les valeurs, lacunes, conflits et conditions d'application de `feasibility.measurement`.

Les 72 scénarios de `measurements.synthetic.json` sont réservés aux tests. Ils vérifient que chaque règle peut aboutir si ses entrées sont présentes. Ils ne constituent aucune preuve concernant le manga.
