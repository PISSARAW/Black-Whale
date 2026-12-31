---
titre: Web App
etage: 2
couvre:
  - apps/web/**
depend-de: [09-la-facade-web]
revu-le: 2026-12-31
empreinte: 72107d9
decisions: []
---

# Application publique

L’application SvelteKit prépare les pages côté serveur et prend en charge les interactions du lecteur dans le navigateur. Les opérations éditoriales privilégiées appartiennent à [l’administration](../admin/README.md).

## Suivre une requête

1. Repérer le chemin dans [l’index des routes](../../docs/.gen/routes.md), puis consulter la [fiche des routes web](src/routes/README.md) pour le chargement, les actions et les erreurs.
2. Pour une lecture de données, contrôler les règles de visibilité et les informations transmises au navigateur dans la [couche serveur](src/lib/server/README.md). Valider la session et les limites de lecture avant de construire la réponse.
3. Pour une interaction, retrouver le [composant](src/lib/components/README.md) et le module propriétaire de la décision. Les règles partagées entre plusieurs interfaces doivent avoir une seule implémentation.

La [carte de la façade](../../docs/carte/09-la-facade-web.md) relie ces responsabilités aux choix de langue et de rendu.

## Budget JavaScript de production

Le seuil Vite reste à 500 kB par chunk client. Les plugins dans
`apps/web/build-tools/` séparent les gros JSON et le catalogue généré des pouvoirs
en fragments stables, et les dictionnaires d’interface par langue. Les imports
restent synchrones et les fichiers canoniques restent les sources de vérité.
Changer une partie du catalogue invalide seulement ses fragments et leurs index.

L’alias exact de `three` utilise les modules source de la version installée.
Les utilitaires partagés restent avec les classes de base ; le moteur WebGL et
les shaders forment deux groupes séparés sans cycle de chunks. Les exemples
Three.js gardent leurs chemins publics. Le découpage client ne s’applique pas
au serveur Node, qui externalise la bibliothèque.

Le build produit `bundle-budget.json` et échoue si un chunk JavaScript client
dépasse 500 000 octets. `apps/web/build-tools/bundleChunks.test.ts` compare les
catalogues reconstruits aux données originales et vérifie les exports nommés,
l’ordre, les caractères échappés et les propriétés spéciales des objets JSON.

## Recherche globale

La palette du bandeau (ou ⌘K hors de la visite) recherche les personnages,
pouvoirs, événements, pièces, factions et pages. Entrée lance la recherche ;
les flèches sélectionnent un résultat, puis Entrée l’ouvre. La visite conserve
son raccourci de recherche de pièces ; le bandeau y ouvre la recherche globale.

`POST /search` lit le cookie de spoilers sur le serveur. Le corps de la requête
ne peut pas élargir le chapitre. Le modèle ne reçoit que la question et un schéma
de critères, jamais le catalogue. Les résultats et leurs liens sont construits
uniquement depuis les documents visibles. Aucun résultat n’est mis en cache ;
seule l’interprétation sans faits est mémorisée dix minutes. La réponse est
`private, no-store` avec `Vary: Cookie`.

Sous un cap réel, les descriptions, alias et affiliations non datés ne servent
pas au classement et ne quittent pas le serveur. Les pouvoirs indatables et les
factions sans date sont exclus, comme les noms issus de corrections d’identité
non datées ; les événements et pièces attestées sont bornés
par leurs chapitres. La fiche d’un pouvoir masque aussi ses données non datées.
Si le modèle est indisponible, une recherche classique reste disponible.

Tests : `apps/web/src/lib/server/siteSearch.test.ts`,
`apps/web/src/routes/search/server.test.ts`,
`apps/web/src/lib/search/SiteSearchState.test.ts` et `tests/site-search.production.spec.ts`.

## Black Whale Cinema

The bilingual catalogue lives at `/cinema` and `/fr/cinema`. The verified public films and trailers use the Explore Black Whale YouTube player. Other trailers play from the site.

- Set `CINEMA_YOUTUBE_API_KEY` to refresh verified video metadata hourly when the catalogue is visited. Set `CINEMA_YOUTUBE_VIDEOS` to add or replace a release by its YouTube link or video ID. The example in `.env.production.example` shows the JSON format. `CINEMA_YOUTUBE_CHANNEL_ID` defaults to the Explore Black Whale channel. For YouTube chapter links, put timestamps in the description starting with `0:00`.
- Add `"transcript":"niveau-zero-en"` for `morenas-game` only if its film ID identifies the 26 min 14 s English cut of _Niveau Zéro_. That links its English transcription and WebVTT subtitles. YouTube subtitles are managed in YouTube Studio.
- Set `CINEMA_TRAILERS_PUBLISHED_AT` to the date the bundled trailers first go public. This supplies their publication date to the structured data, sitemap and feed.
- Set `GOOGLE_SITE_VERIFICATION` and `BING_SITE_VERIFICATION` to the HTML verification values for the site, then submit `/sitemap.xml` and `/sitemap-video.xml` in Google Search Console and Bing Webmaster Tools. The localized RSS feeds are at `/cinema.rss` and `/fr/cinema.rss`.
