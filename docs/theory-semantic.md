# P13 — Reformulation assistée par Ollama

Dans le [laboratoire de théories](theory-engine.md), une phrase comme
« Au chapitre 370, Belerainte aurait croisé Loberry à l’intérieur de la
chambre 1014 » peut conduire à plusieurs vérifications. Les deux personnes
partageaient-elles la même chambre ? La position de Belerainte était-elle
confirmée dans la chambre 1014 ?

## Parcours du lecteur

1. Activer l’aide à la reformulation dans le formulaire. La case est décochée par défaut.
2. Comparer les propositions à chaque passage original et consulter les sources.
3. Corriger le brouillon, en particulier les idées que la reformulation a omises.
4. Valider le texte. Le laboratoire effectue alors une nouvelle analyse sans IA.

Une proposition ne modifie jamais le score initial. Le résultat validé porte
sur le texte modifié. Une présence simultanée dans une chambre ne démontre
ni rencontre intentionnelle, ni échange d’informations. Les intentions et les
liens de causalité restent à interpréter. Le catalogue et les prévisions
enregistrées ne changent pas.

## Configuration et données

Le serveur web réutilise le client Ollama du site. Définir `OLLAMA_URL` et
`OLLAMA_MODEL` pour afficher l’option. Le client accepte `OLLAMA_TOKEN` et
`OLLAMA_TIMEOUT_MS` (8 secondes par défaut). Le modèle doit accepter le
format JSON contraint de l’API de conversation. Sans configuration, seule
l’analyse standard est proposée.

Après activation, le serveur transmet au service configuré les passages
non reconnus qui ont des prémisses candidates, avec les choix associés.
Ces passages peuvent contenir du texte libre. Les cookies, le registre des
prévisions et les preuves du moteur ne font pas partie de la requête.
Les règles de conservation du service Ollama dépendent de son déploiement.

## Contrôles

- Le serveur construit les choix à partir des noms visibles et non ambigus,
  des chambres, des pouvoirs et des termes du passage. Il écarte notamment
  les questions, les dates futures et les négations courantes.
- Le modèle peut sélectionner jusqu’à huit identifiants parmi quarante choix.
  Toute réponse mal formée, enrichie de champs supplémentaires ou contenant
  des identifiants répétés ou inconnus est rejetée.
- Les deux versions linguistiques doivent être lisibles par le laboratoire.
  Le brouillon doit tenir dans huit affirmations et 1 200 caractères.
- Seul le moteur vérifie les observations selon la limite du lecteur et produit
  les liens. Le modèle peut choisir une mauvaise prémisse, ce qui justifie la
  relecture avant tout nouveau calcul.
- Au-delà de cinq demandes assistées par minute et par adresse sur un processus,
  ou si Ollama est indisponible, l’analyse standard reste accessible dans les
  limites habituelles du laboratoire.
