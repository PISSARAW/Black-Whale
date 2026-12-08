# Décors du flashback de Meteor City

Les décors couvrent les chapitres 395 à 397 du tome 38 Kana. Le registre de prévisualisation indique les pages de référence pour chaque décor. Les couleurs, les dimensions et les liaisons entre espaces sont des choix d’adaptation. L’usine et le bois de la Vallée brumeuse sont des reconstitutions libres de lieux nommés dans le texte.

Depuis la racine du dépôt, lancer `pnpm --dir apps/web exec vite --config demos/sarasa/meteor-city/vite.config.ts` puis ouvrir [la prévisualisation](http://127.0.0.1:3039/demos/sarasa/meteor-city/). Les menus permettent de choisir le décor et son cadrage. La souris permet d’orbiter, de déplacer la vue et de zoomer. Le paramètre `?lieu=foret` ouvre directement la forêt des recherches.

## Utilisation dans un plan

Chaque module exporte une fonction qui crée un groupe Three.js indépendant, à l’échelle du mètre, avec le sol de jeu à Y = 0. La scène du plan fournit l’éclairage, la caméra et les personnages. Le registre [locations.ts](./locations.ts) contient les cadrages de départ en coordonnées locales. Les abords instancient le même modèle d’église que le décor principal.

Quelques éléments peuvent être récupérés par leur nom dans Three.js pour le tournage.

| Décor               | Élément                                      | Nom de l’objet                                                                                         |
| ------------------- | -------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Salle audiovisuelle | Porte, écran CRT, micro                      | `av-room-door-leaf`, `av-crt-screen`, `av-recording-microphone`                                        |
| Auditorium          | Écran, projecteur, micro                     | `projection-surface`, `projector-and-stand`, `removable-stage-microphone`                              |
| Abords              | Accueil, sortie des enfants, placement d’Uvô | `church-approach-mark-welcome`, `church-approach-mark-children-exit`, `church-approach-mark-uvo-group` |

## Personnages articulés

- **Neuf futurs fondateurs.** Kuroro Lucilfer (Chrollo), Pakunoda (Paku), Uvô (Uvogin), Franklin Bordeau, Sharl (Shalnark), Machi Komacine, Phinks Magcub, Feitan Portor et Nobunaga Hazama. Chaque fondateur a une version enfant et une version plus âgée d’après l’ellipse de la dernière page du chapitre 397.
- **Deux amies de la troupe de doublage.** Sheera (Sheila) et Salassa (Sarasa).
- **Adultes nommés.** Le père Rizole (Lisores), l’embaumeuse Renkon (Renko) et Risnorth, dont le nom est donné au chapitre 405.
- **Rôles sans nom.** La nourrice de Salassa et la femme visible auprès d’elle, les anciens du conseil, les complices de Risnorth, les trois enfants du fourgon, le public des projections dont les premiers volontaires, les habitants de la rue, les équipes de recherche et les personnes présentes à la veillée.
- **Rôles sur la cassette ou évoqués pendant la répartition.** Clean Red, Pink, Purple, Orange, Green, Blue et Yellow, Grafino et les autres monstres, le professeur, le roi et la reine des Makuro, et la princesse.

La [prévisualisation des personnages](http://127.0.0.1:3039/demos/sarasa/meteor-city/cast/) affiche les deux âges côte à côte et propose les poses debout, marche et assise. Pour un plan, les exports `founders` et `supporting` de [registry.ts](./cast/registry.ts) fournissent les profils. Appeler `buildFounder(design, 'child' | 'older')` ou `buildSupporting(design)` dans [castModel.ts](./cast/castModel.ts), puis ajouter `model.root` à la scène et piloter `model.animate` sur l’horloge du plan.

Les visages et les corps du mode Tour servent de base quand le catalogue contient la personne. Les autres personnages utilisent la même articulation avec des profils et accessoires spécifiques. Huit tenues de l’ellipse viennent de la séquence de fondation existante. Celle de Phinks et les couleurs choisies à partir du manga monochrome relèvent de l’adaptation. Les rôles évoqués pendant la répartition des Clean Rangers ont des silhouettes originales inspirées de la cassette.

Références du relevé. [Tome 38 Kana](https://www.kana.fr/produit/hunter-x-hunter-t38/) · [Chapitre 405](https://shonenjumpplus.com/episode/9253191255190010680)

## Animatique · La trouvaille

Les vingt premières secondes du flashback utilisent la décharge et les versions enfants de Franklin, Sharl et Kuroro. La caméra survole les monticules et descend vers les enfants pendant dix secondes, puis le travelling au ras des téléviseurs se termine à 00:19. Le plan du trio ouvre l’échange suivant. La bande comprend trois voix anglaises Kokoro, des ambiances de synthèse et des sous-titres anglais désactivables.

Depuis la racine du dépôt, lancer `node apps/web/scripts/render-formation-395-tour.mjs --flashback`. Le MP4 est écrit dans `output/sarasa`. Le rendu utilise Chromium, FFmpeg et un Python avec `kokoro-onnx` et NumPy. Le projet cherche par défaut le modèle et la banque de voix dans `/tmp/black-whale-level-zero-tts`. Les variables `KOKORO_PYTHON` et `KOKORO_ASSETS` permettent de choisir l’interpréteur et le dossier des poids.

Pour l’extrait suivant, lancer `node apps/web/scripts/render-formation-395-tour.mjs --continuation`. Le remontage reprend la même caméra sur le trio à 00:20, resserre sur Sharl puis Kuroro, passe au caillou vers 00:30 et revient aux réactions à la voix hors champ. Sharl recule, Franklin serre la cassette et Kuroro cherche la voix du regard. De 00:35 à 00:37, Uvô entre par la gauche dans un plan large. Il traverse la crête en pied et transfère son poids sur le téléviseur avant le gros plan. Les répliques sont doublées en anglais avec Kokoro.

Pour 00:40–01:00, lancer `node apps/web/scripts/render-formation-395-tour.mjs --confrontation`. Le plan large accompagne le saut d’Uvô jusqu’à sa réception. Franklin s’interpose et passe la cassette à Kuroro. Le montage revient brièvement à leur dispute, puis suit Kuroro seul. Le moteur s’entend hors champ sur son arrêt. Les dialogues anglais adaptés du découpage B04–B06 utilisent les mêmes voix Kokoro.

Pour 01:00–01:20, lancer `node apps/web/scripts/render-formation-395-tour.mjs --bike-arrival`. Le moteur précède l’arrivée de Phinks et Feitan dans l’allée. Le freinage mène au champ-contrechamp avec Kuroro, puis à l’insert de la cassette et au départ de la moto. Les répliques B06–B07 sont adaptées en anglais et doublées avec Kokoro.

Pour 01:20–01:40, lancer `node apps/web/scripts/render-formation-395-tour.mjs --second-tape`. Le rappel du cours de langue n° 20 et l’insert sur le boîtier bleu distinguent les deux cassettes. Une cloche annonce l’église. Kuroro traverse la cour avec ses fleurs, regarde les petites tombes et franchit le seuil.

Pour 01:40–02:00, lancer `node apps/web/scripts/render-formation-395-tour.mjs --rizole`. Le travelling dans la nef révèle le père Rizole au lutrin. Kuroro pose sa question sur les tombes et reçoit sa mise en garde. Le retour au cimetière amorce la narration du plan C03. Les répliques adaptées et la narration sont en anglais avec Kokoro.

Pour 02:00–02:20, lancer `node apps/web/scripts/render-formation-395-tour.mjs --meteor-oath`. Le cimetière raccorde la narration à une évocation de l’accord et du serment au conseil. Rizole envoie ensuite Kuroro à la salle audiovisuelle, où il découvre Paku près du téléviseur. La narration et les répliques adaptées sont doublées en anglais avec Kokoro.
