# Meteor City · Version de 25 minutes maximum

**Durée vérifiée 24 min 26,92 s.** [Voir le film remixé](../../../../../output/sarasa/Meteor-City-Version-25-Minutes-Nouveau-Mixage-Kokoro-EN.mp4) · [Écouter le mix seul](../../../../../output/sarasa/Meteor-City-Version-25-Minutes-Nouveau-Mixage-EN.m4a)

Ce montage reprend les scènes des chapitres 395 à 397 à partir de l’animatique de réalisation. Il conserve les nouveaux Power Cleaners, le doublage anglais et les thèmes du projet. Les actions et les dialogues de liaison sont adaptés pour le film. La ville, le parvis, la lisière et le cimetière ont des plans assez larges pour que les trajets restent lisibles.

## Scènes développées pour ce montage

| Séquence                     |   Entrée | Durée | Traitement                                                                                                                      |
| ---------------------------- | -------: | ----: | ------------------------------------------------------------------------------------------------------------------------------- |
| Le chemin de l’église        | 01:27,62 | 00:57 | Vue du hameau, marche de Kuroro avec les fleurs, petites tombes et entrée dans la nef.                                          |
| La bande et les deux langues | 03:13,83 | 01:02 | Échange entre Paku et Kuroro sur ses études et le passage vide de la bande.                                                     |
| Le premier doublage          | 05:53,21 | 01:00 | Salassa prend la voix de Clean Orange. Paku et Sheera l’écoutent pendant que Kuroro règle le départ des répliques.              |
| Les voix reconnues           | 07:57,88 | 01:04 | Les regards passent de l’écran aux voisins. La salle comprend d’abord le principe du doublage puis identifie les voix.          |
| Une troupe en répétition     | 11:22,96 | 01:02 | L’arrivée des nouveaux interprètes change le travail de groupe. Uvô reprend sa voix de méchant avec les indications des autres. |
| Météor City cherche Salassa  | 15:44,96 | 01:10 | Les groupes se répartissent dans les rues. Les appels et les réponses situent les hameaux avant le passage à la forêt.          |
| Le retour sous la pluie      | 18:43,79 | 01:10 | Des plans larges et le poids du portage accompagnent le retour. « Kuroro après la forêt » entre en retrait.                     |
| Les fleurs et le silence     | 20:31,96 | 01:05 | Le groupe se rassemble autour de la tombe. « Les petites tombes » cède la place au vent et aux fleurs dans le dernier plan.     |

La découverte reste hors champ, avec la pluie, le souffle et les voix. La fin suit le vote et raccorde sur la formation de la Brigade trois ans plus tard. Le toit et la salle vide appartiennent à l’autre montage. L’attribution de la contrainte à Paku est écartée de cette version.

## Mixage et direction des voix

Le mix anglais suit exactement la durée du montage. Les prises sont redirigées à l’intérieur des fenêtres de parole existantes. L’interprétation passe par le débit, l’attaque des mots, les respirations, les arrêts et la distance à la source. Les timbres de chaque personnage restent reconnaissables d’un acte à l’autre.

| Repère                      | Écoute                                                                                               |
| --------------------------- | ---------------------------------------------------------------------------------------------------- |
| 01:00 · La moto de Phinks   | Écouter le déplacement du moteur et le passage des voix du lointain au proche.                       |
| 05:53 · Le premier doublage | Suivre l’élan de Salassa au micro et le temps que les autres prennent pour lui répondre.             |
| 09:07 · La panne            | Écouter la cassette s’arrêter tandis que la salle et le projecteur continuent d’exister.             |
| 17:45 · La découverte       | Entendre la pluie, le souffle, puis la difficulté de Kuroro à répondre. Aucun thème musical.         |
| 18:44 · Le retour           | « Kuroro après la forêt » accompagne la marche. Les pas et le tissu donnent son poids au portage.    |
| 23:17 · Le premier chef     | Écouter le calme et la rugosité dans la voix d’Uvô. Le « Serment de l’Araignée » revient en retrait. |

Les voix du téléviseur et de la projection gardent une acoustique de diffusion. Le mixage laisse la différence entre les gradins, la nef, les hameaux et la forêt se faire entendre au fil des plans. La musique vient des pistes déjà produites pour Meteor City.

## Fabrication

Le fichier [plans-25.json](plans-25.json) contient les entrées, les dialogues anglais et les plages des thèmes. Le montage utilise les clips rendus dans `output/sarasa/version-25`.

```sh
node apps/web/scripts/render-meteor-city-feature.mjs
python3 apps/web/scripts/assemble-meteor-city-25.py --check
python3 apps/web/scripts/assemble-meteor-city-25.py
```

Le conformateur contrôle la durée des huit exports et le plafond de 25 minutes avant d’encoder. Sur macOS, `--videotoolbox` active l’encodeur H.264 matériel.

Le master audio assemble les trois WAV stéréo à 48 kHz du dossier `output/sarasa/version-25/son` et vérifie l’image, les sous-titres et les chapitres à l’export.

```sh
python3 apps/web/scripts/master-meteor-city-mix25.py --stems output/sarasa/version-25/son
```
