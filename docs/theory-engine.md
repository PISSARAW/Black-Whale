# Theory Engine — contexte du voyage

Le serveur reconstitue un dossier à partir du catalogue chargé au démarrage.
Une mise à jour des données nécessite donc un redémarrage du serveur.

```http
GET /theories/context?chapter=369&actor=furykov&actor=loberry
```

Le chapitre est obligatoire et doit figurer dans le catalogue du voyage à partir du 359.
La limite de lecture du visiteur reste prioritaire. Répéter `actor` pour comparer
jusqu’à douze identifiants de personnages. Les doublons sont regroupés dans l’ordre demandé.

- `readerFacts` contient les événements sourcés du voyage dans leur ordre chronologique,
  avec le chapitre de la scène, le titre, le lien et les bornes temporelles disponibles.
  Une révélation tardive peut ainsi décrire une scène plus ancienne.
- `targetEventId` désigne le dernier instant du voyage reconstitué. Un retour en arrière
  ne fait pas reculer ce repère.
- `characters[].position` conserve le statut, la méthode et les sources du World Model.
  Au chapitre 369, la présence de Furykov en chambre 1014 est confirmée, celle de Loberry
  est possible. Une position `LAST_KNOWN` est historique. `UNKNOWN` et `CONFLICT`
  ne permettent pas de conclure à une absence.
- `characters[].states` décrit les états physiques et sociaux documentés. Les
  `eventIds` des états et positions renvoient à `readerFacts`.
- `characters[].knowledge` contient les informations attribuées à cet individu,
  avec les sources des guides. Un propos rapporté peut être faux. Une liste vide
  ne prouve pas l’ignorance du personnage.

La réponse est privée et sans cache. La route renvoie 400 pour une syntaxe invalide,
404 pour une sélection indisponible ou masquée et 429 au-delà de 30 requêtes par minute
par adresse et par processus. Aucun score ni texte de fan ne fait partie de ce dossier.
