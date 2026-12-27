# P13 · Relecture de 60 prédictions de fans, chapitres 351 à 410

**Sur 50 hypothèses portant sur les événements du manga, 24 sont confirmées et 26 réfutées.** Dix autres prédictions portent sur le moment où le récit changera de scène ou de personnage. Leur résultat reste séparé. Les 60 propositions proviennent de 33 fils de discussion. P13 reprend les sept cas de P12.

## Erreur de prévision

Le Brier est la moyenne des erreurs quadratiques après division de la note par 100. Une valeur plus basse est préférable. Donner systématiquement 50/100 produit 0,2500. La colonne « confirmées » décrit les propositions des fans. Elle ne donne pas le taux de réussite du moteur.

| Échantillon                                           | Cas | Confirmées | Brier initial | Après ajustement |
| ----------------------------------------------------- | --: | ---------: | ------------: | ---------------: |
| Événements et mécanismes                              |  50 |         24 |        0,2236 |           0,2071 |
| Dont cas ayant un précédent à la même note            |  38 |         17 |        0,2250 |           0,2032 |
| Une hypothèse par chapitre de verdict                 |  26 |         13 |        0,2316 |           0,2261 |
| Lectures dès le chapitre 391 avec réglage figé au 390 |  18 |         10 |        0,2426 |           0,2330 |
| Sept cas P12 rejoués seuls                            |   7 |          4 |        0,2431 |           0,2506 |
| Rythme du récit, calcul séparé                        |  10 |          5 |        0,2219 |           0,2014 |

Les lignes se recoupent. Le gain de 0,0165 sur les 50 hypothèses tombe à 0,0055 avec une seule hypothèse par chapitre de verdict. Les deux tests de sensibilité gardent le même sens. Leur taille et la sélection manuelle empêchent de conclure que le gain se reproduira en production.

## Méthode et limites

- Chaque entrée renvoie au commentaire quand son lien est disponible, sinon au fil. Les dates au jour près sont celles des discussions. Les dates au mois près désignent le mois de publication du chapitre de lecture. Les textes Reddit sont modifiables. Les dates ne certifient pas l’antériorité de chaque révision.
- La proposition est limitée à un fait vérifiable. Par exemple, la mort clinique d’Hisoka est distincte d’une mort définitive. Une supposition sur le chapitre suivant expire à la fin de ce chapitre. Une interprétation non tranchée ne reçoit aucun verdict par défaut.
- Les notes sont reconstituées après lecture des dénouements avec la règle P11 des hypothèses isolées. Les justifications sont éditoriales et bilingues. Elles ne reproduisent pas les commentaires. Pour les ajouts, une autre explication plausible représente une déduction uniforme de cinq points. Les profils et les arguments restent consultables dans les données du serveur.
- Pour chaque note, le calcul retient au plus une observation par chapitre de verdict strictement antérieur au chapitre de lecture. La première hypothèse par ordre de lecture prime, puis l’ordre stable des données en cas d’égalité. L’ajustement donne au score de départ le poids de dix observations. Le test réduit refait intégralement le calcul après sélection d’une seule proposition par chapitre de verdict, toutes notes confondues.
- Le test temporel utilise seulement les verdicts acquis avant le chapitre 391 pour ajuster les hypothèses formulées à partir de ce chapitre. Les cas traversant cette frontière ne servent pas à entraîner ce test. Les profils ont tout de même été rédigés après coup.
- Les notes initiales du bilan principal vont de 35 à 52. À 52, huit cas sur huit sont confirmés. À 42, seuls deux sur onze le sont. Cette concentration peut refléter un biais de sélection ou de notation rétrospective. Aucun résultat ne valide les notes extrêmes ni les théories complexes.
- Aucun changement des notes publiques, des 139 théories ou des prévisions enregistrées. Les cas historiques ne sont jamais ajoutés au registre prospectif. Les 138 prévisions du catalogue attendent encore un verdict et BW-024 reste une reconstitution distincte.

## Index vérifiable

Les notes ajustées indiquées ci-dessous utilisent les résultats disponibles au moment de la lecture dans chaque échantillon. Le chapitre de verdict est celui retenu pour pouvoir trancher la proposition, même si la scène s’est produite plus tôt.

### Événements et mécanismes

| Discussion                                                                             | Lecture → verdict | Proposition                                                                            | Initial → ajusté | Verdict   |
| -------------------------------------------------------------------------------------- | ----------------- | -------------------------------------------------------------------------------------- | ---------------: | --------- |
| [2016-04](https://www.reddit.com/r/HunterXHunter/comments/4fteqh/comment/d2bt3eb/)     | 351 → 357         | Chrollo remportera le duel.                                                            |       52 → 52,00 | Confirmée |
| [2016-05-02](https://www.reddit.com/r/HunterXHunter/comments/4hjn7k/comment/d2qbocx/)  | 352 → 357         | Hisoka simulera une marque de Soleil et Lune pour piéger Chrollo.                      |       41 → 41,00 | Réfutée   |
| [2016-05](https://www.reddit.com/r/HunterXHunter/comments/4j0znz/)                     | 353 → 356         | Chrollo transformera ses marionnettes en bombes.                                       |       44 → 44,00 | Confirmée |
| [2016-05](https://www.reddit.com/r/HunterXHunter/comments/4l5cqq/comment/d3kjktw/)     | 355 → 356         | Chrollo déclenche l’explosion de la tête par le corps décapité.                        |       47 → 47,00 | Confirmée |
| [2016-06-02](https://www.reddit.com/r/HunterXHunter/comments/4m72c4/comment/d3tfsza/)  | 356 → 357         | La dernière explosion emportera aussi Chrollo.                                         |       35 → 35,00 | Réfutée   |
| [2016-06-02](https://www.reddit.com/r/HunterXHunter/comments/4m72c4/comment/d3t28tc/)  | 356 → 357         | La mort d’Hisoka sera constatée à la fin du combat.                                    |       52 → 52,00 | Confirmée |
| [2016-06-16](https://www.reddit.com/r/HunterXHunter/comments/4odf12/comment/d4bsbz7/)  | 358 → 377         | La Brigade embarquera sur le Black Whale.                                              |       47 → 51,82 | Confirmée |
| [2016-06-16](https://www.reddit.com/r/HunterXHunter/comments/4odf12/comment/d4bsbz7/)  | 358 → 405         | Le véritable Hisoka sera à bord du Black Whale.                                        |       47 → 51,82 | Confirmée |
| [2016-07](https://www.reddit.com/r/HunterXHunter/comments/4qlvxp/comment/d4u18ak/)     | 360 → 361         | La souris qui interroge Sayird appartient à Marayam.                                   |       42 → 42,00 | Réfutée   |
| [2017-07](https://www.reddit.com/r/HunterXHunter/comments/6n922u/comment/dk7ohg7/)     | 364 → 365         | Seul Zhang Lei voudra une trêve avec le camp de Woble parmi les trois appelants.       |       42 → 38,18 | Réfutée   |
| [2017-07-28](https://www.reddit.com/r/HunterXHunter/comments/6q17yi/comment/dktt2ba/)  | 366 → 367         | La bête gardienne de Camilla tuera Musse au prochain chapitre.                         |       42 → 35,00 | Réfutée   |
| [2017-08-04](https://www.reddit.com/r/HunterXHunter/comments/6rji77/comment/dl5gvwl/)  | 367 → 368         | Une bête gardienne remontera jusqu’à Oito pendant son espionnage au prochain chapitre. |       47 → 51,82 | Réfutée   |
| [2017-08-04](https://www.reddit.com/r/HunterXHunter/comments/6rji77/)                  | 367 → 368         | Oito verra d’autres princes par Little Eye.                                            |       52 → 56,36 | Confirmée |
| [2017-08-17](https://www.reddit.com/r/HunterXHunter/comments/6ua0yf/comment/dlr691r/)  | 368 → 369         | Emperor Time continue pendant l’inconscience de Kurapika.                              |       50 → 50,00 | Confirmée |
| [2017-08-17](https://www.reddit.com/r/HunterXHunter/comments/6ua0yf/)                  | 368 → 369         | Leorio soignera Kurapika au chapitre suivant.                                          |       38 → 38,00 | Réfutée   |
| [2017-08](https://www.reddit.com/r/HunterXHunter/comments/6vr14l/)                     | 369 → 370         | Furykov provoquera un combat au chapitre suivant.                                      |       42 → 32,31 | Réfutée   |
| [2018-02](https://www.reddit.com/r/HunterXHunter/comments/7usah7/)                     | 372 → 375         | La bête de Marayam abrite son entourage dans un espace séparé.                         |       47 → 47,50 | Confirmée |
| [2018-02](https://www.reddit.com/r/HunterXHunter/comments/7usah7/)                     | 372 → 375         | Hanzo seul a été isolé dans une autre dimension.                                       |       42 → 30,00 | Réfutée   |
| [2018-02](https://www.reddit.com/r/HunterXHunter/comments/7usah7/comment/dtmryva/)     | 372 → 373         | Musse mourra dans sa confrontation avec Camilla.                                       |       45 → 45,00 | Confirmée |
| [2018-02](https://www.reddit.com/r/HunterXHunter/comments/7usah7/)                     | 372 → 373         | La Camilla qui avance sur Musse est une imitation créée par sa bête.                   |       35 → 31,82 | Réfutée   |
| [2018-02](https://www.reddit.com/r/HunterXHunter/comments/7usah7/comment/dtmv6dk/)     | 372 → 382         | Salé-salé lancera une attaque collective au banquet.                                   |       39 → 39,00 | Réfutée   |
| [2018-02](https://www.reddit.com/r/HunterXHunter/comments/7usah7/)                     | 372 → 375         | Personne ne peut quitter l’espace de Marayam.                                          |       42 → 30,00 | Réfutée   |
| [2018-02](https://www.reddit.com/r/HunterXHunter/comments/7xyzsm/comment/ducgezw/)     | 374 → 381         | La bête de Kacho crée le tunnel aller.                                                 |       42 → 30,00 | Réfutée   |
| [2018-02](https://www.reddit.com/r/HunterXHunter/comments/7xyzsm/)                     | 374 → 383         | Une jumelle mourra en protégeant l’autre.                                              |       42 → 30,00 | Confirmée |
| [2018-03-30](https://www.reddit.com/r/HunterXHunter/comments/88b2is/comment/dwj8v4b/)  | 380 → 383         | Les jumelles rentreront ensemble chez elles grâce au tunnel.                           |       44 → 49,09 | Réfutée   |
| [2018-09](https://www.reddit.com/r/HunterXHunter/comments/9hevm0/)                     | 381 → 382         | Salé-salé mourra avant le banquet.                                                     |       52 → 60,00 | Confirmée |
| [2018-09-28](https://www.reddit.com/r/HunterXHunter/comments/9jkvtk/comment/e6tn93w/)  | 382 → 386         | La flèche réécrit la volonté de Shikaku sans transfert de conscience.                  |       42 → 26,25 | Réfutée   |
| [2018-09-28](https://www.reddit.com/r/HunterXHunter/comments/9jkvtk/)                  | 382 → 404         | Le corps du garde de Halkenburg survit au transfert initial.                           |       50 → 54,55 | Confirmée |
| [2018-10](https://www.reddit.com/r/HunterXHunter/comments/9ldjhx/comment/e75tzgn/)     | 383 → 384         | Senritsu sera condamnée à la prison ou à mort dès le prochain chapitre.                |       39 → 35,45 | Réfutée   |
| [2018-10-12](https://www.reddit.com/r/HunterXHunter/comments/9niovq/)                  | 384 → 385         | Theta profitera du Zetsu pour tenter de tuer le prince.                                |       52 → 63,08 | Confirmée |
| [2018-10-12](https://www.reddit.com/r/HunterXHunter/comments/9niovq/)                  | 384 → 387         | Theta tuera le prince pendant cet exercice.                                            |       47 → 55,00 | Réfutée   |
| [2018-10-19](https://www.reddit.com/r/HunterXHunter/comments/9phjvn/comment/e81ysyz/)  | 385 → 387         | La musique de Senritsu produit la fausse scène du tir vue par Theta.                   |       42 → 30,59 | Réfutée   |
| [2022-10-28](https://www.reddit.com/r/HunterXHunter/comments/yfoddi/)                  | 392 → 393         | La Brigade capturera Luini vivant pour Feitan lors de cette confrontation.             |       44 → 45,00 | Réfutée   |
| [2022-10-28](https://www.reddit.com/r/HunterXHunter/comments/yfoddi/comment/iu4wq2g/)  | 392 → 405         | L’homme du pont 3 est simplement Hisoka démaquillé.                                    |       50 → 54,55 | Réfutée   |
| [2022-10-28](https://www.reddit.com/r/HunterXHunter/comments/yfoddi/)                  | 392 → 405         | La riposte a empêché Lynch de porter son coup.                                         |       45 → 50,00 | Réfutée   |
| [2022-11-04](https://www.reddit.com/r/HunterXHunter/comments/ylvrv4/)                  | 393 → 405         | Lynch a survécu à sa rencontre avec le faux Hisoka.                                    |       50 → 54,55 | Réfutée   |
| [2022-11-20](https://www.reddit.com/r/HunterXHunter/comments/z067p8/)                  | 395 → 397         | Sarasa deviendra l’actrice évoquée à Yorknew.                                          |       39 → 32,50 | Réfutée   |
| [2022-11-25](https://www.reddit.com/r/HunterXHunter/comments/z4alle/)                  | 396 → 397         | Sarasa ne survivra pas à sa sortie solitaire.                                          |       52 → 65,71 | Confirmée |
| [2022-11-27](https://www.reddit.com/r/HunterXHunter/comments/z639i1/)                  | 396 → 397         | Chrollo sera enlevé à la place de Sarasa.                                              |       35 → 29,17 | Réfutée   |
| [2022-12-16](https://www.reddit.com/r/HunterXHunter/comments/znedym/)                  | 398 → 405         | Bonolenov se fait passer pour Hisoka au pont 3.                                        |       44 → 41,54 | Confirmée |
| [2024-10-20](https://www.reddit.com/r/HunterXHunter/comments/1g80nze/comment/lsum9d9/) | 403 → 404         | Le corps d’origine de Halkenburg mourra après l’attaque du tribunal.                   |       52 → 68,00 | Confirmée |
| [2024-10-20](https://www.reddit.com/r/HunterXHunter/comments/1g80nze/comment/lsysqgj/) | 403 → 404         | Halkenburg a pris le corps de Balsamilco.                                              |       52 → 68,00 | Confirmée |
| [2024-10-20](https://www.reddit.com/r/HunterXHunter/comments/1g80nze/comment/lsuz2p9/) | 403 → 410         | Benjamin recourra à la loi martiale.                                                   |       44 → 41,54 | Confirmée |
| [2024-11-03](https://www.reddit.com/r/HunterXHunter/comments/1gios4h/comment/lv9zd3r/) | 405 → 406         | Morena est le trésor que Chrollo cherche à voler.                                      |       39 → 30,00 | Réfutée   |
| [2024-11-17](https://www.reddit.com/r/HunterXHunter/comments/1gtfd6s/comment/lxlzf1f/) | 407 → 408         | Morena recherche une spécialiste en recrutant Borksen.                                 |       42 → 27,37 | Confirmée |
| [2024-11-17](https://www.reddit.com/r/HunterXHunter/comments/1gtfd6s/comment/lxlmnlz/) | 407 → 409         | Morena demandera un baiser en échange de la carte Deal.                                |       44 → 45,71 | Confirmée |
| [2024-11-23](https://www.reddit.com/r/HunterXHunter/comments/1gxx9gn/)                 | 408 → 409         | Borksen récupérera Oui grâce à la carte Retour.                                        |       47 → 54,38 | Confirmée |
| [2024-12-01](https://www.reddit.com/r/HunterXHunter/comments/1h453ig/)                 | 409 → 410         | Borksen pouvait sortir avec X mais y renonce pour acquérir une capacité.               |       47 → 54,38 | Réfutée   |
| [2024-12-01](https://www.reddit.com/r/HunterXHunter/comments/1h453ig/comment/lzw14dw/) | 409 → 410         | Borksen a marqué la carte Retour.                                                      |       49 → 49,00 | Confirmée |
| [2024-12-01](https://www.reddit.com/r/HunterXHunter/comments/1h453ig/comment/m00totc/) | 409 → 410         | Morena sait que Borksen a triché.                                                      |       44 → 45,71 | Confirmée |

### Rythme du récit

| Discussion                                                                             | Lecture → verdict | Proposition                                                             | Initial → ajusté | Verdict   |
| -------------------------------------------------------------------------------------- | ----------------- | ----------------------------------------------------------------------- | ---------------: | --------- |
| [2016-05](https://www.reddit.com/r/HunterXHunter/comments/4j0znz/comment/d32qv9a/)     | 353 → 354         | Hisoka contre-attaquera au chapitre suivant.                            |       49 → 49,00 | Confirmée |
| [2016-06-16](https://www.reddit.com/r/HunterXHunter/comments/4odf12/comment/d4bla4y/)  | 358 → 359         | Le départ attendra encore plusieurs chapitres.                          |       42 → 42,00 | Réfutée   |
| [2018-10](https://www.reddit.com/r/HunterXHunter/comments/9ldjhx/comment/e75zz66/)     | 383 → 384         | Le prochain chapitre montrera un combat entre Hunters.                  |       42 → 38,18 | Réfutée   |
| [2018-10-12](https://www.reddit.com/r/HunterXHunter/comments/9niovq/)                  | 384 → 385         | Le récit reviendra à Silent Majority avant de montrer le plan de Theta. |       42 → 38,18 | Réfutée   |
| [2022-10-21](https://www.reddit.com/r/HunterXHunter/comments/y9mduu/comment/it6lod4/)  | 391 → 392         | Le prochain chapitre suivra les deux partenaires de Hinrigh.            |       45 → 45,00 | Confirmée |
| [2022-11-20](https://www.reddit.com/r/HunterXHunter/comments/z067p8/comment/ix3tzsi/)  | 395 → 396         | Le jeune Nobunaga apparaîtra au chapitre suivant.                       |       44 → 44,00 | Confirmée |
| [2024-10-13](https://www.reddit.com/r/HunterXHunter/comments/1g2rky9/comment/lrq7u8v/) | 402 → 403         | Le chapitre suivant montrera la tentative de Balsamilco.                |       52 → 52,00 | Confirmée |
| [2024-10-20](https://www.reddit.com/r/HunterXHunter/comments/1g80nze/comment/lsuw8ut/) | 403 → 404         | Zhang Lei poursuivra son entretien avec Kurapika au chapitre suivant.   |       52 → 52,00 | Confirmée |
| [2024-11-23](https://www.reddit.com/r/HunterXHunter/comments/1gxx9gn/)                 | 408 → 409         | Le chapitre suivant déplacera l’action au pont 1.                       |       42 → 32,31 | Réfutée   |
| [2024-12-01](https://www.reddit.com/r/HunterXHunter/comments/1h453ig/comment/lzxr71u/) | 409 → 410         | Le chapitre suivant reviendra dix heures en arrière.                    |       42 → 32,31 | Réfutée   |
