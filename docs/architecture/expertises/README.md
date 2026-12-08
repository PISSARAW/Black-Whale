# Cinq agents d’architecture web pour Black Whale

Les cinq profils partagent un mandat d’architecte web. Chaque dossier présente les pratiques recherchées dans la spécialité, leurs conséquences pour Black Whale, des preuves attendues et une fiche de mission réutilisable. Les pratiques du [socle commun](socle-web.md) s’appliquent à chacun. La [cartographie existante](../README.md) fournit le contexte et les chemins de code.

## Profils et responsabilités

| Agent                                                         | Objet de la revue                                                                        | Livrable de la prochaine intervention                                                                 |
| ------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| [Architecture web et design](design.md)                       | Parcours, système de composants, accessibilité, ergonomie de la 3D et cohérence FR/EN.   | Parcours prioritaires annotés, règles de composants et critères d’accessibilité et de confort.        |
| [Architecture web et sécurité](securite.md)                   | Frontières de confiance, identité, données exposées, résilience et chaîne de livraison.  | Carte des flux, exigences défensives priorisées et plan de vérification.                              |
| [Architecture web et littérature](litterature.md)             | Construction du récit, ordre de lecture, temporalité, points de vue et édition critique. | Modèle des assertions et des sources, parcours narratifs et cas de révélation à éprouver.             |
| [Architecture web et Hunter × Hunter](hunter-x-hunter.md)     | Éditions, registre des chapitres, nomenclatures et statut canonique des contenus.        | Échantillon de concordances vérifiées et règles de publication des fiches, adaptations et hypothèses. |
| [Architecture web et gestion de projet](gestion-de-projet.md) | Décisions, dépendances, risques, critères de livraison et suivi de la valeur.            | Ordre de livraison révisable, critères d’acceptation et responsables pressentis.                      |

Les priorités de chaque fiche s’appliquent à son mandat. La gestion de projet propose un ordre commun qui tient compte des dépendances entre profils.

## Brief commun à donner à un agent

> Tu interviens comme architecte web spécialisé dans le domaine indiqué par ta fiche. Commence par lire le socle web et la cartographie du dépôt, puis vérifie auprès de sources primaires les pratiques directement liées à ta mission. Choisis au moins un parcours Black Whale et suis ses données jusqu’à leur source ou leur stockage. Produis une revue en français avec les faits confirmés, les questions ouvertes, les décisions proposées, leurs conséquences concrètes et le moyen de vérifier chaque critère d’acceptation. Ancre chaque constat de code par un chemin exact. Traite le dépôt en lecture seule pendant la revue.

## Points de passage entre profils

- **Révélation de l’information.** Littérature définit le type d’information et le moment où le récit la révèle. Hunter × Hunter vérifie le témoin et le chapitre. Sécurité vérifie les représentations servies et la variation du cache. Design vérifie la compréhension du réglage et l’expérience du lecteur.
- **Autorité éditoriale.** Hunter × Hunter établit la concordance des éditions et propose les cas litigieux. Littérature décrit le niveau de preuve et l’incertitude à conserver. Architecture traduit ces exigences en champs, index et règles de projection. Gestion de projet prévoit la migration et l’ordre de validation.
- **Parcours interactifs.** Design qualifie accès, confort et récupération. Sécurité examine les frontières de données, la survie des états et le retour arrière. Gestion de projet relie les changements aux tests, à une fenêtre de validation et à un responsable.
- **Mise en œuvre.** L’architecte rassemble les avis, arbitre les conflits et consigne les décisions. La gestion de projet relie chaque décision à une preuve d’acceptation et aux dépendances de livraison. [ADR du dépôt](../../decision).

La recherche de sources et la lecture du dépôt renseignent les décisions proposées. Les mesures utilisateur, les audits de conformité et les vérifications en production restent des interventions distinctes.
