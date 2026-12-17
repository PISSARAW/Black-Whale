# Visite hispanophone du Black Whale

Après mise en ligne, vérifier la [visite](https://exploreblackwhale.com/es/black-whale/tour), la [galerie](https://exploreblackwhale.com/es/black-whale/tour/media) et les [sources](https://exploreblackwhale.com/es/llms.txt) dans une fenêtre privée puis avec un plafond de lecture. En dessous du chapitre 363, le salon 1014 reste masqué. La visite libre peut montrer des éléments ultérieurs. Les deux vidéos existantes ont des fiches en espagnol sans promesse de doublage.

## Mesurer une fois les pages publiées

Les panels sont facultatifs. Les requêtes réelles peuvent être facturées. Le panel général de 500 questions reste inchangé.

| VISIBILITY_PANEL        | Périmètre                                             | Appels par fournisseur |
| ----------------------- | ----------------------------------------------------- | ---------------------: |
| spanish-tour            | Requêtes communes                                     |                     12 |
| spanish-variants        | Espagne, Mexique, Argentine, Colombie, Chili et Pérou |                     12 |
| spanish-countries       | 21 marchés, mêmes requêtes pour chacun                |                    252 |
| spanish-countries:ES,MX | Deux marchés uniquement                               |                     24 |

Pour les deux premiers panels, choisir parmi google, bing, openai et perplexity. Les six variantes régionales testent la formulation des questions. Seuls Google et Bing reçoivent un marché. Pour le panel par pays, utiliser uniquement les moteurs et fournir SERPAPI_KEY dans l’environnement. Un marché demandé peut ne pas être pris en charge.

```sh
VISIBILITY_PANEL=spanish-countries:ES,MX VISIBILITY_PROVIDERS=google,bing VISIBILITY_MAX_REQUESTS=48 node scripts/visibility/collect.mjs
```

Archiver le dossier visibility-results entre deux collectes. Comparer les fichiers spanish-countries.json datés avec `node scripts/visibility/country-trends.mjs avant.json apres.json`. Vérifier séparément le rang du domaine et celui de la visite espagnole. Un marché non confirmé ou une erreur ne prouve aucune absence. Relire les réponses des IA avant de qualifier les citations.

## Partage éditorial

La [page de partage](https://exploreblackwhale.com/es/black-whale/tour/share) propose cinq formats par ressource. Brouillons à adapter uniquement après avoir vérifié les pages publiées, les règles de chaque communauté et les préférences de contact des auteurs. Éviter les commentaires promotionnels et les envois groupés.

### Début de la traversée

[Vidéo consacrée au début de la guerre de succession](https://www.youtube.com/watch?v=XE0Aoxa3Slc)

> Hola, soy el desarrollador de Explore Black Whale. Al ver el tema de tu vídeo sobre las amenazas a bordo, pensé que sería útil mostrar dónde se reúnen los pasajeros al zarpar. Recreamos el salón del banquete en 3D y explicamos qué distancias hemos estimado. ¿Te serviría para situar la recepción en un próximo análisis? La visita libre puede mostrar detalles de capítulos posteriores.
>
> https://exploreblackwhale.com/es/black-whale/tour/banquet

### Les trois familles

[Analyse des familles mafieuses](https://www.youtube.com/watch?v=QSaPKTno6WQ)

> Hola, desarrollo una reconstrucción no oficial del Black Whale. Para acompañar el tema de las tres familias, preparé un recorrido en español que permite saltar de una planta a otra. ¿Te ayudaría a explicar cómo se reparten las zonas del barco? Los enlaces entre salas son estimaciones, así que para los hechos de la historia recomiendo citar el manga.
>
> https://exploreblackwhale.com/es/black-whale/tour

### Communautés de lecteurs

> Hola, soy el creador de Explore Black Whale. ¿Permiten publicar una comparación entre un plano de Togashi y una sala reconstruida en 3D por fans? Indicaría mi relación con el proyecto, el capítulo de referencia y los posibles spoilers. Puedo enviarles una vista previa antes de abrir el hilo.

Ne compter que les liens réellement observés sur une page tierce. Le [format du registre](arabic-community-links.md) accepte aussi les destinations espagnoles. Garder les données hors du dépôt et contrôler les entrées avec `node scripts/visibility/community-links.mjs ~/liens-es.json`.
