# Nen offensif et positions à la sortie du chapitre 420

[Explore Black Whale](https://exploreblackwhale.com) · [YouTube @konixx764](https://www.youtube.com/@konixx764)

Sur les 182 positions réexaminées, 26 dossiers gagnent une précision historique ou une limite de portée. Les 15 suppositions, 10 derniers lieux connus et une inconnue concernés gardent leur catégorie. Au repère 420.3, le modèle conserve 132 suppositions, 46 derniers lieux connus, 4 inconnues, 42 déductions et une position attestée.

## Contacts et effets différés

| Scène            | Observation                                                                                                                                                                                 | Ce qu’elle permet de situer                                                                                                                                                                |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 370.0–2 et 376.4 | Loberry signale la poupée. [Sakata](https://hunterxhunter.fandom.com/wiki/Sakata) tire sur les serpents près de Barrigen, puis sur trois après l’attaque de Myuhan.                         | Les tirs aboutissent aux créatures visibles dans la 1014. Le corps de l’utilisateur de Silent Majority reste inconnu.                                                                      |
| 390.4–5          | [Zakuro](https://hunterxhunter.fandom.com/wiki/Zakuro_Custard) immobilise Bille avec le sang de sa blessure. Lynch frappe Perigord. Hinrigh rejoint le duo et touche les armes des soldats. | Le trio s’éloigne quand les canons transformés tirent sur leurs porteurs. Les menottes changées en pigeons interviennent au chapitre suivant.                                              |
| 392.0–1          | [Lynch](https://hunterxhunter.fandom.com/wiki/Lynch_Fullbokko) frappe Hanal puis Bonolenov déguisé.                                                                                         | Les coups sont séparés de 32 s à 3 min 41 s dans la simulation. La réponse de Body and Soul est privée. Le chapitre 405 révèle l’identité du second homme.                                 |
| 394.0–1          | Bille frappe Tassi par-derrière devant la porte intérieure du repaire.                                                                                                                      | Le geste commence 5 à 12 s après la réapparition estimée. Le passage par la 3101 a déjà eu lieu.                                                                                           |
| 399.0–1          | Hinrigh lance deux couteaux. Terebellum reçoit le premier et Orarge intercepte le second devant Perigord. Nobunaga attaque ensuite Yokotani.                                                | Les deux lancers commencent à 11–21 s d’intervalle. Le sabre intervient encore 82–123 s plus tard. Le contact avec Yokotani ne détermine pas la place de Terebellum lors des deux lancers. |

Les fiches et résumés Hunterpedia ont été consultés dans les copies locales, notamment les [chapitres 390](https://hunterxhunter.fandom.com/wiki/Chapter_390) et [399](https://hunterxhunter.fandom.com/wiki/Chapter_399). Les durées proviennent des relevés de lecture du projet pour les tomes 37 et 38. Elles incluent paroles et actions et ne donnent aucune vitesse de projectile.

## Jour 12

Le tir depuis la 1009 et les premiers tirs du couloir VVIP sont séparés de 31 min 23 s à 48 min 23 s. La découverte des patrouilles mortes au casino suit ces derniers de 2 min 17 s à 5 min 12 s. Elle ne date pas leur mort.

Le virage de Tserriednich précède ou coïncide avec le rapport de Chiyamasi dans 19 combinaisons. Les combinaisons 1, 3 et 13 laissent les deux ordres ouverts. Pour la pulvérisation du TSK-17, 8 combinaisons imposent un virage antérieur ou simultané et 14 permettent les deux ordres. Le rayon perceptif estimé à 36 m ne fournit ni portée balistique ni rayon de dispersion.

Les trois autres inconnues restent sans indice offensif exploitable. Les attaques dans la 1014 ne situent pas la véritable Woble. Le combat de Padaille ne localise pas le corps de Misha. Aucune attaque ne rattache la personne au micro de la Tour Céleste au navire.

## Vérification

Les [étapes physiques](../apps/web/src/lib/server/offensePhases.ts) restent distinctes des [calculs conditionnels](../scripts/chronologie/deck-offense.mjs). Les [22 variantes](../apps/web/src/lib/server/deckOffense.json) sont en secondes. Les valeurs négatives indiquent un ordre inversé. Le jour 10 est calculé séparément, sans lui appliquer les variantes du jour 12.

Depuis la racine, lancer `node_modules/.bin/tsx scripts/chronologie/deck-routes.mts` puis `node scripts/chronologie/check.mjs`.
