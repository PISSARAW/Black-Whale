# Hunter Earth · Parcours de contrôle

1. Ouvrir /earth?place=he-047 sans limite de lecture. Contrôler Yorknew, la région et le plan de ville. Basculer le favori et vérifier les deux boutons, puis le carnet sur /hunter.
2. Ouvrir le plan puis descendre au niveau de la rue. Avancer dans l’ouverture. Vérifier la transition Rue → Intérieur et revenir sur ses pas. Tester le retour au plan puis la fermeture.
3. Vérifier à largeur réduite que le document ne déborde pas, que les quatre directions restent accessibles et que la brume se désactive.
4. Abaisser la limite à 39 et rouvrir le lien. Vérifier que la ville et le favori sont masqués. Restaurer la limite initiale.
5. Ouvrir une scène depuis Timeline et revenir depuis Ship ou Tour. Comparer les identifiants source. Vérifier les liens du laboratoire après modification des deux scénarios.

Contrôle local WebKitGTK à 447 px sur la route isolée en anglais. La sélection de Yorknew et le favori ont fonctionné. Le passage de la rue à l’intérieur a été observé à 8 m, sans débordement horizontal. Les essais sur iOS physique et le parcours interapplications en production restent à faire.

## Navigation immersive

- Ouvrir `/fr/earth`. Vérifier le cadrage du globe et la barre d’échelle. Tester le zoom à la molette sur une côte, puis mesurer l’angle entre deux points. Les coordonnées sont simulées.
- Chercher « Yorknew » ou « York Shin ». Zoomer sur le repère centré jusqu’à ×100. La caméra doit traverser le quartier et atteindre la rue sans ouvrir de dialogue. Inverser le geste pour remonter. Tester la même descente sur Greed Island (Masadora), Soufrabi, Meteor City et Lukso (sans limite de lecture). Vérifier la mention « Position hypothétique ». Vérifier Zaban, l’Arbre-Monde, le NGL, le pont du Black Whale et les secteurs d’expédition. Zoomer sans sélection en mer puis à terre et contrôler la remontée.
- Choisir « Survol 3D », tourner par glissement, puis descendre, activer la nuit et entrer dans le bâtiment. Tester « Plan urbain » séparément, fermer le plan puis revenir au globe à ×22.
- Dans le menu, choisir la chronologie mondiale et le chapitre 4, maison des Kiriko. Lancer le trajet indicatif sur le schéma local.
- Ouvrir `/fr/earth?chapter=39`. York Shin doit être absente. Restaurer l’atlas et vérifier que la limite de lecture personnelle reste inchangée.
- Sur écran étroit, vérifier que les commandes restent accessibles. Échap ferme les panneaux puis quitte le plein écran. Vérifier la carte statique sans contexte Canvas.

## Décors partagés avec les visites du site

- Avec WebGL 2, vérifier les maisons rondes des Kurta à Lukso, la place de Nancha et les trois secteurs de Meteor City. Marcher du quartier vers le parvis et la décharge sans limite de lecture. Avant le chapitre 397, vérifier que les deux derniers secteurs sont absents.
- Sur Greed Island, vérifier le pavillon de départ, le portique d’Antokiba, la boutique de sorts à Masadora et la piste des Badlands. Survoler puis redescendre et comparer les bâtiments avec les visites d’origine.
- Sans WebGL 2, vérifier que la descente reste accessible avec le décor de simulation. Les quêtes et personnages interactifs restent dans les visites complètes.

## Arrivées du Black Whale et de la Tour céleste

- Sans limite de lecture, ouvrir `/fr/earth?place=he-115`. À ×48, viser la coque puis cliquer ou zoomer. À ×54, déplacer le plan et survoler une pièce pour lire son nom. Cliquer sur la chambre 1001 et vérifier l’arrivée dans le vestibule de l’appartement, sans sélecteur ni changement de page.
- Marcher avec les flèches à travers les portes turquoise. Suivre les passages dorés ou appuyer sur E pour franchir la liaison indiquée. À pied, monter au pont 1-C puis descendre au 5 et remonter au 1-C avec les boutons de pont ou Page précédente et Page suivante. Chaque trajet doit montrer les marches en 3D. Appuyer sur E pour suspendre ou reprendre la marche automatique. Avancer puis reculer avec les flèches et vérifier le retour au même palier. Remonter au globe. Vérifier la réapparition de la coque et la continuité du canevas.
- Vérifier les accès directs au quai de Kakin, aux quartiers des princes et au théâtre avec les repères he-114, he-116 et he-117. Vérifier également l’arène de Clash (he-045), le bureau du doyen (he-131) et les arrivées de Meteor City (he-060).
- Avec une limite de lecture, la liste complète des pièces reste masquée. Les espaces de Meteor City sont proposés à partir du chapitre 397.

## Recette de publication P290 à P309

Depuis la racine du dépôt, après installation des dépendances du projet, lancer les vérifications suivantes.

```sh
pnpm --filter @black-whale/web exec vitest run src/lib/earth/validation
pnpm --filter @black-whale/web exec vitest run src/lib/earth
pnpm exec playwright test tests/hunter-earth.spec.ts tests/hunter-earth-release.spec.ts --project=chromium --project=mobile --workers=1
```

Le dernier contrôle nécessite les navigateurs Playwright Chromium et WebKit et les services de test configurés à la racine. Conserver la trace Playwright en cas d’échec. La simple découverte des scénarios avec `--list` ne valide aucune interaction.

| Contrôle                     | Résultat attendu                                                                                                                       |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Édition intégrale            | 185 lieux enregistrés et 11 secteurs simulés. Les 35 lieux non situés ont des coordonnées vides dans le registre exporté.              |
| Chapitres 343 et 344         | Passage du monde humain au cadre étendu. Les coordonnées humaines restent réversibles.                                                 |
| Chapitres 358 et 359         | Apparition du Black Whale et de la traversée estimée. Comparer le repère du navire au tracé exporté.                                   |
| Lien de lieu au chapitre 190 | La limite figure dans le lien. Avec une limite personnelle à 39, York Shin reste masquée.                                              |
| Contributions                | Vérifier le retour dans la même édition après rechargement et l’absence de la note privée dans le fichier de propositions.             |
| Défis                        | Terminer cinq questions, revoir les erreurs et vérifier la progression locale lors du retour dans Hunter ID.                           |
| Impression et export         | Vérifier visuellement les étiquettes, les sources et la numérotation commune des cartes. Ouvrir les PNG de 1920 × 1080 et 3840 × 2160. |

Pour la recette sur appareil physique, relever le SHA, le navigateur, la taille d’écran, la langue et la limite de lecture. En portrait puis en paysage, essayer la recherche au clavier, le zoom tactile, les annonces du lecteur d’écran et le partage natif. Consigner séparément les résultats observés, les échecs et les cas non exécutés. La cohérence du registre ne certifie pas l’exactitude des coordonnées dans le manga.
