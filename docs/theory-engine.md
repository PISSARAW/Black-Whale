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

## Registre éditorial

Les pages `/theories` et `/fr/theories` acceptent `q` et `chapter`. Par exemple,
`/fr/theories?chapter=370&q=kurapika` recherche les versions courantes visibles
à cette limite. La recherche globale référence uniquement la page du registre.

Pour ajouter une fiche dans `apps/web/src/lib/server/theories/catalog.ts` :

1. Choisir un identifiant stable et une première entrée dans `versions`.
   Rédiger en français et anglais le titre et le résumé de l’idée attribuée.
2. Citer en premier la publication de cette version avec son auteur, sa date
   au format AAAA-MM-JJ et un lien direct sans paramètres de suivi. Les autres
   références sont complémentaires. Pour Discord, vérifier le droit de publier
   le message et le lien, puis confirmer avec `publicationApproved: true`.
3. Définir `chapter` comme seuil éditorial de lecture pour toute la version,
   y compris les informations que révèlent les liens. Ce seuil ne prouve
   ni l’antériorité de l’idée ni la date de sortie du chapitre.
4. Décomposer la proposition en hypothèses identifiables. Donner pour chacune
   un critère de vérification éditorial et les identifiants de 1 à 12 personnages.
   Les liens ouvrent le dossier P0 au chapitre choisi par le lecteur.
5. Pour une évolution, ajouter une version complète en fin de liste.
   Conserver les identifiants des hypothèses inchangées. Les dates principales
   et les chapitres doivent être croissants ou égaux. La revue Git permet
   de vérifier que les anciennes versions sont préservées.

Les deux fiches initiales résument les titres et descriptions publics des vidéos.
Les hypothèses et leurs critères sont des reformulations éditoriales. Le registre
ne transmet aucun texte de fan au catalogue canonique.
