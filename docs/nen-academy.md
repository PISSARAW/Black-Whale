# Nen Academy

Les routes `/fr/nen-academy` et `/nen-academy` proposent le même parcours. Le lanceur, le guide, la recherche, le sitemap et les documents de découverte les référencent.

## Observer le Nen avec les personnages de Clash

Dans la première leçon, choisir Gon, Kurapika, Hisoka ou Biscuit puis passer de Ten à Ren. Changer de personnage conserve la technique affichée. La leçon sur les catégories permet de sélectionner un portrait pour voir l’affinité du combattant et un exemple de capacité. L’agrandissement donne accès à la fiche Clash quand elle existe.

Les poses sont des vues fixes des modèles de Black Whale Clash. Gon, Hisoka et Biscuit portent les tenues du registre de Greed Island. Pour le Double, on voit Hisoka face à Kastro. L’atelier représente les deux corps par un pictogramme, car Kastro ne figure pas dans Clash. Aucun portrait n’est attribué au responsable inconnu de Silent Majority.

Les vues utilisent les modèles, les poses, les états d’aura et les chaînes du jeu. Des repères pédagogiques soulignent les yeux, les mains et la portée des techniques. Le serveur filtre les portraits selon le chapitre et les combattants disponibles. Les exemples sur les princes suivent les seuils des dossiers. Gon, présent dès le début du manga, vient du duel de Greed Island.

Pour reproduire les images WebP avec Chrome installé, exécuter `node apps/web/scripts/nen-academy/render.mjs` depuis la racine du dépôt. Ajouter des identifiants pour limiter le rendu, par exemple `node apps/web/scripts/nen-academy/render.mjs gon kurapika`. La leçon affiche ces fichiers directement, y compris sur les appareils sans WebGL.

Sur ordinateur, la frise ouvre directement les dix leçons. Le bouton Programme permet de les retrouver depuis tous les espaces, y compris sur téléphone. Les dossiers renvoient à leur chapitre et à la leçon associée. En revenant de la leçon 3, on peut reprendre la surveillance de cabine à l’étape en cours.

Dans l’atelier Hatsu, les commandes Composer et Analyse permettent de passer du brouillon au résultat sur téléphone. Le coût affiché tient compte de la variante sélectionnée.

## Choix pédagogiques

- Les dix cours précèdent l’examen de dix situations. Le diplôme Hunter ID est ludique. Les réponses sont accessibles côté client pour la correction immédiate.
- Les dossiers du voyage sont filtrés côté serveur. Les numéros indiquent à partir de quel chapitre afficher le dossier. Le dialogue de Morena avec Borksen apparaît au chapitre 408. Les rappels antérieurs à la traversée servent de prérequis.
- La lecture de personnalité d’Hisoka est subjective. La simulation de l’eau tire une réaction au hasard. Le goût est décrit et les anneaux de Spécialisation illustrent une réaction inhabituelle.
- Les positions intermédiaires sont des repères graphiques approximatifs. Les quatre degrés et les exemples viennent des [tableaux de l’exposition Togashi de 2022](https://voraciousdrake.wordpress.com/2024/11/14/translation-and-clarification-of-the-nen-charts-from-the-togashi-exhibition/). Les six auto-évaluations et les priorités de travail appartiennent à l’atelier.
- Le Double de Kastro combine deux opérations. Le Jajanken de Gon sélectionne une variante après une préparation commune. Dans le studio, la branche 0 s’applique à chaque variante. Le calcul du budget est un modèle pédagogique indépendant du moteur de combat. Les défis de terrain ouvrent les modes existants avec leurs combattants autorisés.

## Exploitation

Appliquer la migration Prisma `20261215210000_nen_academy` avant la mise en service du nouveau serveur web et régénérer le client. Elle ajoute le booléen Hunter.diploma et les tables AcademyDojo, AcademyMember et AcademyPost. Les comptes existants démarrent sans diplôme.

La progression et le profil d’étude restent dans `academy-v1` sur ce navigateur. Un emplacement `nen-studio-v1` conserve le brouillon sur demande. Valider l’examen avec une session Hunter associe le diplôme à ce compte. Les dojos nécessitent cette session. Un code aléatoire de 144 bits permet de rejoindre un groupe. Les membres voient les alias et les 60 publications récentes accessibles à leur chapitre. Le professeur voit aussi le statut du diplôme. Les messages sont libres et leur seuil correspond au chapitre de l’auteur à la publication. Le filtrage ne vérifie pas le contenu saisi. La suppression du compte du professeur supprime son dojo en cascade.

Le tuteur fonctionne par recherche locale par défaut. Pour sélectionner un cours via GenOS, définir côté serveur `GENOS_URL` (origine), `GENOS_TOKEN` (jeton Bearer autorisé à exécuter le playground et lire le flux) et `GENOS_MODEL` (URI du modèle). Le serveur utilise POST /api/prompts/playground puis GET /api/prompts/jobs/{id}/stream. Si GenOS est absent, la configuration Ollama existante peut prendre le relais. Les erreurs et délais dépassés ramènent à l’index local. La question, le rôle et les cours généraux sont soumis au moteur configuré. Seul un numéro de leçon valide est exploité. Les dossiers de voyage et les données de compte restent hors du prompt.
