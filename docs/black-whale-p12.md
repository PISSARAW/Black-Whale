# P12 — Journal de bord et passagers de la visite

## Parcourir le voyage

Ouvrir **Journal de bord** au-dessus de la scène, choisir un événement ou utiliser **Précédent** et **Suivant**. **Lire** avance de huit secondes en huit secondes, après le chargement de chaque étape. Fermer le journal, ouvrir les options ou quitter l’onglet suspend la lecture. La dernière étape permet de revenir au début.

Le journal suit l’ordre chronologique du voyage. Certains retours de chapitre sont donc normaux. Le serveur filtre les scènes selon la limite de lecture et les révélations différées avant d’envoyer les titres. Le lien conserve le lieu demandé, le mode de visite et les réglages de positionnement P10.

L’événement détermine les présences, les vestiges et l’heure du bord. Une heure indéterminée reste indéterminée. Les traces d’aura documentées à l’échelle du chapitre gardent cette précision. Les décors modifiés comptent les lieux affectés par les événements enregistrés. La lecture ne déplace pas la caméra vers une autre pièce.

En l’absence de base de données, le catalogue assure la navigation, les heures explicites et les changements de décor. Le journal signale alors que la distribution des personnages nommés est indisponible. Les parcours guidés, les cadrages manga et la simulation alternative conservent leurs propres règles.

## Passagers anonymes

![Huit variantes des modèles de la visite rendues dans Three.js](boat-p12-passengers.png)

Les huit variantes utilisent le constructeur de personnages de la visite, les articulations de marche, les vêtements et les visages du moteur. La pose de protection répond à la pression du Nen. Les figurants restent anonymes pour En et ne deviennent ni des personnages du catalogue ni des cibles.

Les parties du corps sont réunies dans un maillage articulé par passager. Les géométries sont partagées entre les passagers de même profil. Le modèle distant de la visite prend le relais au-delà de 24 mètres. Le plafond reste de 12 figurants en qualité basse et 22 sinon. Le coût augmente par rapport aux deux appels de rendu des anciens figurants simplifiés.

## Vérifications reproductibles

- Ouvrir `/fr/tour?world=free&space=tier-4-central-passage&eventId=ch-398-the-heil-ly-hideout-is-traced-to-tier-2`.
- Revenir à l’étape précédente, puis relancer la lecture. Le nombre de décors modifiés passe de 1 à 0 puis à 1. Le lieu demandé reste le passage central.
- Abaisser la limite de lecture au chapitre 395. Le chapitre 398 doit disparaître des choix et le mur doit être intact.
- Observer les passagers de près, puis à distance. En mode mouvements réduits, les poses doivent rester fixes.

Le test isolé des huit modèles proches a produit huit appels de rendu et 54 038 triangles. Cette mesure exclut le bateau et les autres éléments de la scène. Les vérifications dans Chromium ont utilisé une fenêtre de bureau et un format mobile, avec le catalogue de secours.
