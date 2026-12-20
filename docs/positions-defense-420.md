# Nen défensif et zones de protection au chapitre 420

[Explore Black Whale](https://exploreblackwhale.com) · [YouTube @konixx764](https://www.youtube.com/@konixx764)

Les 22 chronologies compatibles conservent les mêmes positions à la sortie sur le pont. Parmi les 182 dossiers examinés, 30 précisent un emplacement antérieur, une durée ou une limite de l’inférence. Ces précisions concernent 18 des 132 positions supposées, 11 des 46 derniers lieux connus et une des quatre inconnues. Les 42 déductions et la position attestée restent hors réexamen.

## Observations intégrées

| Scène   | Indice                                                                                                                                                                                          | Limite spatiale                                                                                                                                                                                              |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 382.2–3 | [Shikaku](https://hunterxhunter.fandom.com/wiki/Shikaku) déploie Culdcept face à Halkenburg.                                                                                                    | La flèche traverse l’écran près de la 1009. Sa trajectoire ne donne pas la place de chaque garde.                                                                                                            |
| 391.0   | [Quorolle et Tevelares](https://hunterxhunter.fandom.com/wiki/Chapter_391) tirent sur les pigeons de Hinrigh. La perceuse de Padaille atteint sa main.                                          | Au N3, l’attaque par-derrière, les tirs et le second menottage sont trois étapes. Daemon n’est pas identifié parmi les tireurs. Les entraves concernent le corps de Padaille, sans localiser celui de Misha. |
| 399.0–1 | [Terebellum](https://hunterxhunter.fandom.com/wiki/Terebellum) touche Yokotani. Les gardes de [LSDF](https://hunterxhunter.fandom.com/wiki/Yokotani) expulsent Nobunaga et poursuivent Hinrigh. | Nobunaga est déjà dans la 3101 pendant le repli de Hinrigh dans la laverie. La présence de Morena dans le repaire ne la place pas devant la porte.                                                           |

Les fiches Hunterpedia ont été consultées à partir des copies locales. Le tome 38, pages 179 à 186, est représenté par les relevés de lecture du projet. Les bornes du coup de sabre passent de 3 h 54 min 45 s – 5 h 08 min 02 s à **3 h 56 min 17 s – 5 h 03 min 05 s avant la sortie**. Les 10 à 27 secondes du repli incluent le recul de Hinrigh. La résistance de la porte n’a pas de durée connue.

## Deux hypothèses vérifiables

**Muteking.** Si la charge débute à 14 h 10 et si la protection démarre immédiatement à la séparation, le cas le plus favorable avec séparation au plus tard à la découverte D donne une marge au temps T de (D − 14 h 10) − (T − D). Le graphe contraint les deux intervalles ensemble. La marge au placement en salle à manger varie de −423 à +300 secondes. Au rapport de Chiyamasi elle est toujours négative, de −890 à −100 secondes. Yushohi peut donc se trouver ailleurs. Aucune destination nouvelle n’est établie.

**Espace de Marayam.** Pour un départ à 14 h 30 à 2 m/s, le seuil est à 14 secondes de la 1005 ou à 21 secondes de la 1001. La durée disponible suffit dans les combinaisons 1 et 2, dépend de l’instant de sortie dans les 3, 4 et 9, et reste insuffisante dans les 17 autres. Ces hypothèses ne prouvent ni le départ de Rihan ni la neutralisation du Nen. Belerainte et Naipei restent situés hors de l’espace protégé tant que la séparation se maintient.

## Reproduction

Depuis la racine, lancer `node_modules/.bin/tsx scripts/chronologie/deck-routes.mts`, puis `node scripts/chronologie/check.mjs`. Le [calcul](../scripts/chronologie/deck-defense.mjs) génère les [22 variantes](../apps/web/src/lib/server/deckDefense.json) en secondes. Les [étapes du récit](../apps/web/src/lib/server/defensePhases.ts) restent indépendantes des horaires simulés.
