# Contre-attaques et positions au chapitre 420

[Explore Black Whale](https://exploreblackwhale.com) · [YouTube @konixx764](https://www.youtube.com/@konixx764)

Parmi les 182 positions réexaminées, 16 suppositions et 7 derniers lieux connus ont gagné une précision. Aucun changement de catégorie au repère 420.3. Les 132 suppositions, 46 derniers lieux connus et 4 inconnues restent distincts des 42 déductions et de la position attestée.

## Ce qui déclenche la riposte

| Déclencheur                         | Indice spatial                                                                                                  | Limite                                                                                                             |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Musse tue Camilla au J2             | Le chat apparaît derrière Musse pendant la vérification du corps. Le décor suggère la 1002.                     | Le cas observé ne donne ni rayon maximal, ni règle démontrée pour plusieurs meurtriers ou une maladie.             |
| Camilla tire à l’entrée de la 1001  | Wolfe tombe au poste. Furykov résiste grâce au Ken, puis suit Camilla dans le salon.                            | Le tir de Camilla ne déclenche pas son propre chat. Furykov l’arrête vivante.                                      |
| Camilla tire dans la 302 au J12     | Le Ken de Benjamin arrête les balles. Benjamin abat les deux servantes, dont Fukataki.                          | Mozbe et Taler ont ouvert la porte. Leur présence dans la pièce au moment des tirs reste inconnue.                 |
| Moswana se sacrifie devant Benjamin | La malédiction vise Benjamin. Il reste dans la 302 pendant la fin de l’échange puis part avec Furykov et Butch. | La marque ne suit pas le corps de Moswana. Aucun exorcisme de Camilla ni aucune relève de Sarahell ne s’en déduit. |

Cat’s Name est montré au [chapitre 373](https://hunterxhunter.fandom.com/wiki/Chapter_373). Le [chapitre 416](https://hunterxhunter.fandom.com/wiki/Chapter_416) montre Benjamin éviter de tuer Camilla directement. Les pages en ligne étant inaccessibles pendant la vérification, les résumés et fiches conservés localement ont été croisés avec les relevés du tome 36, pages 45 à 59, et la chronologie du projet.

Les autres contre-mesures n’ajoutent aucun poste fixe. Combo Master permet à Furykov de cumuler le temps d’observation. Aucune fabrication continue ne l’immobilise en 302. Predator exige une analyse personnelle de Rihan. Aucun usage démontré contre la protection de Marayam ne prouve une entrée en 1013. La disparition des serpents de Silent Majority ne révèle pas l’utilisateur. Aucun déclenchement observé ne localise Woble, le corps de Misha ou la personne au micro de la Tour Céleste.

## Vérification des 22 chronologies

- Au J2, le début de la salve de Musse précède l’apparition du chat de 2 à 11 s. Après le réveil de Camilla, il s’écoule 55 s à 3 min 32 s avant les tirs au poste et encore 30 à 59 s avant la salve dans le salon.
- Au J12, les 516 s minimales avant la sortie concernent le premier ordre en 302. La mort de Fukataki se situe entre cet ordre et le sacrifice de Moswana, de 8 min 08 s à 30 min 58 s avant la sortie.
- L’hypothèse de 148 mots prononcés sur place après le sacrifice réserve 49 à 74 s avant le départ. La découverte de Balsamilco en 1009 peut suivre le sacrifice de 8 s ou le précéder de 1 min 44 s. Elle précède le départ de Benjamin de 41 s à 2 min 58 s dans les 22 variantes. Le placement en salle à manger reste possible des deux côtés du départ.

Les [étapes physiques](../apps/web/src/lib/server/counterPhases.ts) ne dépendent pas des horaires simulés. Le [calcul](../scripts/chronologie/deck-counter.mjs) produit les [22 variantes](../apps/web/src/lib/server/deckCounter.json) en secondes. Les valeurs négatives indiquent un ordre inversé. Pour reproduire le contrôle, lancer `node_modules/.bin/tsx scripts/chronologie/deck-routes.mts` puis `node scripts/chronologie/check.mjs`.
