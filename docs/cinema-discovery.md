# Veille YouTube de Cinéma

Dans GitHub Actions, le workflow **Cinema YouTube discovery** examine la chaîne tous les jours à 05 h 27 UTC sur la branche principale. Pour le tester après fusion, choisir **Run workflow** sur cette branche. Le job dispose uniquement d’un accès en lecture au dépôt et ne modifie aucune fiche.

## Configuration

Enregistrer une clé YouTube Data API v3 dans le secret Actions `CINEMA_YOUTUBE_API_KEY`. La configuration du serveur web ne se transmet pas à GitHub. Si la clé manque, le job signale une erreur.

Les variables Actions suivantes sont facultatives.

- `CINEMA_YOUTUBE_CHANNEL_ID` remplace la chaîne Explore Black Whale.
- `CINEMA_YOUTUBE_VIDEOS` reprend le JSON des associations supplémentaires de la production, par exemple `{"morenas-game":{"film":"Hfsel45hJK4"}}`.
- `CINEMA_YOUTUBE_IGNORED_IDS` contient les identifiants à écarter après examen, séparés par des virgules.

Pour une exécution locale, exporter les mêmes variables et lancer `node --import tsx scripts/cinema/scan.ts` à la racine du dépôt.

## Lecture du rapport

Le résumé du job liste les liens à examiner. L’artefact `cinema-review`, conservé 14 jours, contient les titres publics, les dates, les durées et les dimensions du lecteur dans `cinema-review.json`.

La collecte parcourt la playlist des mises en ligne par pages de 50, avec un plafond de 100 pages. Elle échoue si le parcours reste incomplet. Elle ignore les films, bandes-annonces et Shorts déjà recensés. Elle écarte les directs et rediffusions identifiés, les contenus privés, bloqués par région, en traitement ou non intégrables.

- `horizontal` contient les vidéos dont la largeur du lecteur dépasse la hauteur. Même un clip très court peut se qualifier.
- `unknown` regroupe les vidéos sans dimensions exploitables. Vérifier le format sur YouTube avant de les retenir.

Les dimensions correspondent au lecteur demandé avec `maxWidth`, conformément à la [documentation YouTube](https://developers.google.com/youtube/v3/docs/videos#player.embedWidth). Elles ne donnent pas la résolution native du fichier.

Pour une vidéo pertinente, préparer la fiche bilingue, la miniature, les références et la limite de lecture, puis associer l’identifiant au film ou à sa bande-annonce dans `apps/web/src/lib/cinema/published.server.ts`. Un candidat reste dans les rapports jusqu’à son intégration ou son exclusion. Aucune publication automatique.
