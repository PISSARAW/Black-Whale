# Tour – recette de la continuité

En développement, ouvrir `/fr/tour?walkAudit&world=free` puis déplier **Diagnostic Tour**.
Le plan local affiche les murs, le mobilier, les portes, les connexions, le départ et le joueur.
Le JSON décrit le plan statique, les volumes et les 500 derniers arrêts (au plus deux par seconde).
Un arrêt inclut le point initial, la cible, la position obtenue et le cap en radians.
Un mur volontaire peut provoquer un arrêt. Le graphe orienté part du banquet et ignore les
entrées réservées à la visualisation. Il ne garantit ni autorisation ni franchissement.

## Parcours à rejouer

1. Départ au passage VIP A, passerelle déployée et libre circulation. Descendre au pont 2,
   suivre le couloir avant vers bâbord puis la promenade jusqu'à la cloison. Contourner
   le panneau par le nord et utiliser E au centre du sas.
2. Sur le pont 3, suivre le couloir avant puis la coursive centrale en évitant les départs
   vers les sous-ponts. Prendre l'escalier du couloir arrière.
3. Sur le pont 4, suivre le couloir avant vers la zone générale nord-ouest. Longer la
   rangée de piliers et repartir vers l'est dans le passage central. Descendre au pont 5.
4. Suivre la coursive principale puis le couloir transversal vers le réfectoire.
   Refaire le trajet à l'envers sans Plans.
5. Pour le parcours court, utiliser **Du pont 4 au réfectoire**, franchir la porte tribord
   de face et de biais, avec et sans maintien J. Tester aussi le bouton tactile. Faire
   demi-tour au réfectoire et retrouver le point de départ.

Dans `apps/web`, exécuter `pnpm exec vitest run src/lib/tour/deckJourney.test.ts src/lib/tour/thresholdSweep.test.ts src/lib/tour/gangwayNavigation.test.ts`.
Les tests utilisent les déplacements du moteur avec une passerelle autorisée et sans obstacles
dynamiques. Les balayages locaux portent sur 511 ouvertures, dans deux sens et avec trois
décalages. La caméra, le rendu des vantaux, les PNJ, les modes restreints et les entrées
tactiles exigent une recette complémentaire. Les nouvelles positions de palier et les
dégagements sont des choix de reconstruction.
