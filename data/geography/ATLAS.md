# Hunter Earth · atlas de reconstruction v1

Usage éditorial. Les pistes de maps.tsv ne donnent pas encore les pages d’une édition contrôlée.
Les sommets sont des approximations manuelles et les numéros de chapitre des pistes à relire.
Aucun dessin de la planète entière ne peut être déduit des sources comparées.

| Repère                                                                                          | Comparaison                                                                                                                                                      | Décision                                                                                                                                                                                 |
| ----------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Monde humain](https://xyz.stars.ne.jp/hunterguide/information-worldmap.html)                   | Le fond des lieux et [celui du V6](https://xyz.stars.ne.jp/hunterguide/succession-darkcontinent.html) conservent le même anneau nord et la même île méridionale. | Grille commune de 256 × 179, nord en haut. Traits simplifiés et petites îles sélectionnées.                                                                                              |
| [Autre cadrage](https://animeslifee.wordpress.com/2013/07/17/hunter-x-hunter-mapa/)             | York Shin reste à l’ouest et Greed Island entre les continents, avec une marge de page différente.                                                               | Comparer les voisinages. Ne pas superposer les pixels bruts.                                                                                                                             |
| [Politique](https://wonderhunter.xsrv.jp/01-04-12.html)                                         | Les six aplats laissent des espaces sans attribution.                                                                                                            | Conserver ces espaces. Réutiliser les segments de côte des pays. Piste 346.                                                                                                              |
| [Mitene](https://h-x-h-unlimited.forumactif.com/t398-cartes-du-monde-hunter-x-hunter)           | Le détail régional distingue la saillie de Hass au nord et les deux Gorutô à l’est.                                                                              | Reconstruction schématique dans l’archipel sud, avec frontières partagées. Pistes 187–188.                                                                                               |
| [Lac et traversée](https://animesoku.com/archives/38675484.html)                                | Le schéma de traversée situe la destination civile à droite du monde humain. La vue du lac offre un autre niveau de détail.                                      | Cadre extérieur distinct. Son encart humain, les rives et les limites de la fenêtre sont des conventions visuelles. Pistes 338, 342, 344 et 359.                                         |
| [Superficie de Greed Island](https://manga-imperial.fr/blogs/blog-hunter-x-hunter/greed-island) | La comparaison à Kotoritana donne une hypothèse de surface. Sur la carte globale, le repère est un symbole.                                                      | Simuler la sensibilité à sa taille apparente. Ne pas calibrer la navigation avec ce symbole. Les 40 km vers Parasta et les 400 km de la cité manquent de couples de points indépendants. |

## Lecture du registre

Depuis packages/canon-compiler, lancer `node --import tsx src/geography/atlas/world.ts ../../data/geography`.
La sortie complète le registre P19 sans changer les fiches originales. Les coordonnées
sont des fractions du cadre indiqué. Tracer le lac sur le fond extérieur, puis les
terres et leurs subdivisions. Utiliser le rectangle d’encart pour passer entre cadres.
Le contour du lac décrit aussi sa rive. Le bord extérieur de la fenêtre ne décrit
aucune côte. Les polygones d’un même groupe ne doivent pas se recouvrir, sauf
les contacts aux frontières. La position des lieux non résolus demeure inconnue.

Les codes de source du registre correspondent à ces comparaisons. Les échelles
calculées sont des scénarios, sans rayon planétaire, latitude ni kilométrage validé.
La sortie ne doit pas être publiée telle quelle, car elle contient des révélations.
