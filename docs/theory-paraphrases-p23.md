# P23 · Relecture des 292 hypothèses en attente

Le fichier `pending420.json` conserve les identifiants et les noms des champs déjà renseignés pour les 292 hypothèses indéterminées de P22 au chapitre 420. La liste provient du rapport `theory-world-review.json` à la fusion de la PR 237. Le build rejoue les 352 hypothèses puis retrouve les 292 par identifiant, même si certaines ont ensuite changé de statut.

| Indicateur sur les 81 chapitres | P22 | P23 |
| ------------------------------- | --: | --: |
| Passages reconnus               |  33 |  55 |
| Chapitres avec extraction       |  22 |  31 |
| Champs distincts extraits       |  34 |  51 |
| Conditions compatibles          |  56 |  56 |
| Conditions exclues              |   4 |   4 |
| Conditions indéterminées        | 292 | 292 |

Plusieurs passages peuvent documenter le même fait. Les champs incluent des précisions de contexte. Les mesures portent sur le corpus de développement et ne donnent pas la précision sur un prochain chapitre.

## Apports de la relecture

Treize hypothèses reçoivent des compléments. Une seule gagne une valeur directement utilisée par son test. Les 279 autres restent sans nouvel élément dans le rapport ciblé.

| Hypothèses                                           | Élément extrait                                                                                            | Ce qui manque encore                                                                                     |
| ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| BW-091, avantage                                     | Benjamin croit avoir tué le prince au ch. 417. Le ch. 418 révèle l'illusion.                               | Le maintien de son éligibilité et le gain politique associé à l'erreur.                                  |
| BW-017, nombre et BW-064, entrant supplémentaire     | Quatorze princes sont annoncés.                                                                            | Le décompte rituel effectif et l'identité du quatorzième inscrit.                                        |
| BW-093, refus                                        | Chrollo quitte la salle avec deux alliés.                                                                  | Une offre d'aide et sa réponse dans la situation étudiée.                                                |
| BW-024, imitation et identification                  | Bonolenov sert de leurre.                                                                                  | La capacité de Chrollo et son identité lors de la scène précise.                                         |
| BW-028, recrutement, BW-052, baiser et BW-054, carte | Le baiser remplit une condition et le choix final est contraint.                                           | Le mécanisme de transfert, le moment de l'infection et une éventuelle modification des règles.           |
| BW-032, isolement et BW-090, priorité                | Halkenburg agit dans le corps de Balsamilco en 1009.                                                       | Le recensement des autres présences et la priorité entre consciences.                                    |
| BW-132, enchaînement et sortie                       | Le prince tient le Zetsu pendant l'annonce. Le catalogue décrit la sortie du champ et les témoins tardifs. | L'absence de délai entre deux visions et le changement de perception au franchissement à Zetsu constant. |

## Fonctionnement

Les transformations prennent en charge certaines constructions françaises et anglaises, les alias, la voix passive, les unités et les relations temporelles. Elles conservent les rôles. Deux phrases qui annoncent un ordre inverse rendent la comparaison indéterminée. Un ordre explicite ne crée aucun horaire. Une incompatibilité avec des temps mesurés suspend aussi le verdict.

La reconnaissance reste bornée aux relations et aux entités prises en charge. De nouvelles formulations peuvent lui échapper. L'extracteur lit les données textuelles du dépôt et n'analyse pas les images. Les simulations de reformulation, de négation et de permutation des rôles sont isolées du catalogue.

Depuis `apps/web`, exécuter `node scripts/build-theory-history.mjs`. Le nouveau fichier `theory-pending-review.json` donne les résultats de la cohorte au dernier chapitre disponible. Chaque ligne distingue les champs supplémentaires, les indices de contexte, les sources et l'effet du World Model sur la note. Le champ `impact` compare le calcul avec et sans le modèle. Il ne mesure pas l'écart de note entre P22 et P23.
