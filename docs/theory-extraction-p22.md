# P22 · Extraction des faits et réévaluation

Lors du build web, `scripts/build-theory-history.mjs` rejoue le catalogue par chapitre de publication. Le serveur utilise le même extracteur lors de la consultation d'un chapitre. Le calcul repart des sources à chaque build, y compris si un résumé a été corrigé. Les 99 contrôles géométriques et temporels existants gardent leurs propres entrées. Les 72 contrôles de mesures et 181 contrôles non spatiaux reçoivent aussi les observations extraites.

## Sources et limites

L'ajout du chapitre au catalogue puis le build déclenchent le traitement. Le système lit les descriptions, les événements clés, les scènes de la chronologie et les résumés des événements reliés au chapitre. Il ne télécharge pas les planches et ne fait pas d'OCR.

La reconnaissance repose sur un vocabulaire contrôlé, principalement anglais comme le catalogue. Elle combine des phrases explicites, des relations de parenté, des noms, des mesures et des temps rapportés au départ. Les formulations du dictionnaire décrivent ce que le moteur saurait reconnaître si le texte le disait. Elles ne constituent jamais une source. Les formulations inédites peuvent être ignorées et une affirmation mal contextualisée peut induire une erreur. La file de réévaluation reste disponible pour la vérification humaine.

- Un titre seul ne suffit pas. Un événement doit référencer son chapitre et être accessible à la limite de lecture. Une scène liée à un événement invalide est écartée. Une scène autonome est rattachée à son chapitre.
- Les marqueurs d'incertitude et les questions bloquent les passages concernés. La filiation biologique nécessite une formulation explicite. Une absence de mention ne devient jamais une négation.
- Les temps sont convertis depuis un repère commun. Le rang de la case ne donne aucune durée. Le moteur conserve la source des observations et écarte les doublons identiques d'une même source.
- Deux valeurs incompatibles suspendent la conclusion. Une exclusion peut plafonner une note et la disparition de son fondement peut lever ce plafond. Le journal des décisions prospectives reste indépendant.

## Contrôle après import

Depuis `apps/web`, exécuter `node scripts/build-theory-history.mjs` pour rejouer uniquement les théories. Le répertoire de sortie contient trois rapports utiles.

| Fichier                    | Contrôle                                                                                                                                                                               |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `theory-extraction.json`   | Pour chaque chapitre, passages reconnus avec texte, provenance et valeurs, identifiants bloqués ou sans correspondance. Les indices de chronologie et de faits clés commencent à zéro. |
| `theory-world-review.json` | Pour chaque hypothèse, sources, valeurs, conflits, lacunes, statut et impact.                                                                                                          |
| `theory-review-queue.json` | Changements à examiner avec les scores avant et après.                                                                                                                                 |

Le rejeu jusqu'au chapitre 420 a retrouvé 34 champs distincts dans 33 passages répartis sur 22 des 81 chapitres. Ces chiffres incluent des formulations du catalogue utilisées pour concevoir les règles. Ils ne mesurent pas la précision ni le rappel sur des chapitres inédits. Les champs déjà renseignés par P20 et P21 restent disponibles.

Pour étendre la reconnaissance, ajouter une variante dans `feasibility/statements.json` ou un patron dans `feasibility/patterns.json` sous `src/lib/server/theories`. Tester le passage, une variante ambiguë et une contradiction dans `extract.test.ts`. Un champ existant ne doit être réutilisé que pour le même épisode et dans la même unité.
