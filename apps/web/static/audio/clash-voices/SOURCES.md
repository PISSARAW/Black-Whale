# Voix de Black Whale Clash

Les banques françaises et anglaises sont synthétisées hors ligne avec
[Qwen3-TTS VoiceDesign 1.7B, version MLX 4 bits](https://huggingface.co/mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-4bit)
et [Qwen3-TTS Base 0.6B, version MLX 4 bits](https://huggingface.co/mlx-community/Qwen3-TTS-12Hz-0.6B-Base-4bit).
Chaque rôle a une description de timbre et de jeu. Aucun enregistrement de
comédien n’est fourni au modèle. Le jeu charge uniquement les MP3 mono à
24 kHz et leurs repères en échantillons.

## Régénération avec Qwen

Sur un Mac Apple Silicon, installer FFmpeg et préparer un environnement
Python 3.11 avec `mlx-audio==0.6.12`, NumPy, SciPy et `praat-parselmouth==0.4.7`. Depuis la racine du dépôt,
exécuter `python apps/web/scripts/build-clash-qwen.py`. Le premier lancement
télécharge les deux modèles. Les prises sont conservées dans
`~/Library/Caches/black-whale/clash-qwen` pour reprendre une génération interrompue.
Les prises Base sont générées par lot pour un personnage et une langue.
La clé de cache inclut le son de référence, sa transcription et toutes les
répliques dans leur ordre de synthèse. Un changement de texte peut donc
nécessiter de réécouter tout le lot.

### Continuité du timbre

Chaque personnage part d’un extrait VoiceDesign commun aux deux langues.
Les WAV mono à 24 kHz de `clash-voice-references` sont des prises synthétiques
de Clash. Le fichier `transcripts.json` indique la réplique source et les mots
prononcés. Qwen3 Base reçoit cet extrait et sa transcription pour les sélections,
les duels, les cris et les appels de Kaméo.

Le fichier `clash-timbre-keep.json` liste par langue et par rôle les répliques
pour lesquelles la prise VoiceDesign a été conservée, notamment les références.
Le choix tient compte de la proximité vocale, de la hauteur, du niveau sonore,
de la durée et de la diction. Les mesures sur les cris très courts sont moins
fiables. Après un changement de référence, réévaluer les deux langues et les
exceptions de ce rôle. Les six réactions non verbales de Terebellum sont communes aux deux
langues. La sélection des prises figure dans `bilingual_recordings`. Les
annonces et les descriptions restent sous VoiceDesign.

Le script utilise les annonces et les noms de Kaméo de `clash_lines.py`,
les appels de `clash-voice-cast.json`, les textes de `selectionLines.json`,
les duels de `rivalExchanges.json` et les descriptions de `victoryDescriptions.json`.
Dans `build-clash-qwen.py`, les descriptions de timbre et de jeu sont communes
aux deux langues. Les indications de jeu de `clash-qwen-takes.json` affinent
certaines prises par langue, rôle et réplique. Elles permettent par exemple
de conserver une diction posée sur une réplique et une projection plus forte
sur un appel du même personnage. Les descriptions d’âge orientent le jeu
sans prétendre fixer l’âge exact des personnages.

### Intonation et interprétation

Le fichier `clash_expression.py` décrit le jeu de chaque combattant en sélection,
la projection de ses appels et l’intensité de ses réactions physiques.
`clash-duel-intentions.json` précise l’intention des deux interlocuteurs pour
chaque duel. Les deux langues partagent cette intention. La ponctuation de
synthèse et les variations des cris ne changent pas les textes affichés.

Les décisions de prise figurent dans `clash-acting.json`, par langue,
personnage et réplique. Une clé absente conserve la prise précédente.

- `retake` utilise une nouvelle interprétation Qwen3 Base avec la même référence.
- `shape` ajuste la prise Qwen existante. Praat modifie légèrement la mélodie
  des passages parlés, avec une limite de 1,8 demi-ton. La courbe de volume
  met en valeur l’attaque d’un effort ou la retombée d’un cri de douleur.
- `both` applique ces ajustements à une nouvelle prise.

Pour revoir une scène, comparer les deux répliques ensemble. Les mesures de
hauteur, de durée et de proximité vocale guident le choix sans mesurer à elles
seules la justesse du jeu. Après modification d’un texte, contrôler les autres
prises du lot ainsi que les noms propres. Les prises régénérées depuis un cache
vide peuvent varier.

### Débit, pauses et articulation

La dernière passe concerne les sélections, les échanges de duel et les appels
de Kaméo. Les cris gardent leurs prises précédentes. Les décisions figurent
dans `clash-diction.json` pour chaque langue, rôle et réplique.

- `pauses` ajuste uniquement les silences intérieurs détectés. Un fondu de
  cinq millisecondes permet de raccourcir les blancs sans couper les syllabes.
  Une respiration déjà présente peut être prolongée entre deux phrases.
- `tempo` règle la vitesse avec le filtre `atempo` de FFmpeg, sans changer
  la fréquence d’échantillonnage. La limite de durée du jeu reste prioritaire.
- `batch` sélectionne une autre prise Qwen3 Base. Les clés de `batches`
  conservent l’ordre de synthèse, y compris les variantes écartées. Le champ
  `suffix` distingue les deux interprétations de chaque texte.

Les modèles de diction de `clash-diction-references` sont des extraits de
voix déjà synthétisées pour Clash dans la langue cible. La transcription et
la réplique d’origine sont dans `transcripts.json`. Les variantes anglaises de
Kurapika utilisent notamment ses répliques face à Melody et à Chrollo pour
guider la prononciation anglaise. Après un changement de référence, vérifier
la diction et le timbre sur le lot complet avant de republier les banques.

### Prononciation des noms

Le lexique `apps/web/scripts/clash-pronunciation.json` associe chaque graphie
source à ses variantes de synthèse par langue et par prise. Un identifiant
comme `kurapika/kurapika--leorio` cible uniquement la réplique de Kurapika
dans ce duel. Le nom reste inchangé à l’écran. Les appels utilisent comme
graphie source la valeur de `KAMEO_NAMES` ou de `SPEECH` dans `clash_lines.py`.

Ces orthographes servent à guider Qwen selon la voix et le contexte. Ainsi,
« Gonne » fait entendre le n de Gon en français. Les lectures s’appuient sur
les usages des adaptations et sur les noms japonais quand les personnages
ne sont apparus que dans le manga. Ce sont des choix de diction pour Clash.
Les fiches de [Nippon TV](https://www.ntv.co.jp/hunterhunter/character/)
donnent notamment les noms en japonais de l’arc animé.

Le script ajuste les durées, filtre la voix de bord et reconstruit les index des
banques à partir des prises traitées. Conserver les MP3 et les index ensemble.

## Anciennes banques Piper

Les scripts historiques ci-dessous produisent les anciennes variantes Piper.
Leur exécution remplace les fichiers Qwen correspondants.

- Français [SIWIS, modèle Piper](https://huggingface.co/rhasspy/piper-voices/blob/main/fr/fr_FR/siwis/medium/MODEL_CARD). Le modèle indique une source [SIWIS](https://datashare.is.ed.ac.uk/handle/10283/2353) sous CC BY 4.0.
- Anglais [LJ Speech, modèle Piper](https://huggingface.co/rhasspy/piper-voices/blob/main/en/en_US/ljspeech/medium/MODEL_CARD). Le modèle indique [LJ Speech](https://keithito.com/LJ-Speech-Dataset/) comme jeu de données du domaine public.

Le script `apps/web/scripts/build-clash-voices.py` génère les deux banques
à partir des modèles ONNX locaux et de FFmpeg. L’option `--description`
génère les banques de narration à partir de `victoryDescriptions.json`. Les modèles et Piper servent
uniquement à la génération des fichiers, hors du jeu.

## Casting du roster

Chaque combattant dispose d’un locuteur distinct par langue, de trois efforts,
trois réactions à la douleur et six appels nominatifs de Kaméo. Les banques de
combat ajoutent une direction de jeu, des variations de débit et une
égalisation propres à chaque rôle.

- Français [MLS, modèle Piper](https://huggingface.co/rhasspy/piper-voices/blob/main/fr/fr_FR/mls/medium/MODEL_CARD) à partir de [Multilingual LibriSpeech](https://www.openslr.org/94/), sous CC BY 4.0.
- Anglais [LibriTTS-R, modèle Piper](https://huggingface.co/rhasspy/piper-voices/blob/main/en/en_US/libritts_r/medium/MODEL_CARD) à partir de [LibriTTS-R](https://www.openslr.org/141/), sous CC BY 4.0.
- Direction de jeu inspirée des [fiches de l’anime de Nippon TV](https://www.ntv.co.jp/hunterhunter/character/) et des tomes [35](https://www.viz.com/manga-books/manga/hunter-x-hunter-volume-35/product/5844), [36](https://www.viz.com/manga-books/manga/hunter-x-hunter-volume-36/product/5990), [37](https://www.viz.com/manga-books/manga/hunter-x-hunter-volume-37/product/7620) et [38](https://www.viz.com/manga-books/manga/hunter-x-hunter-volume-38-0/product/8650).

`apps/web/scripts/clash-voice-cast.json` regroupe la direction, les locuteurs,
les phonèmes et les répliques par vague de cinq. Exécuter
`python apps/web/scripts/build-clash-roster-voices.py /chemin/vers/les/modeles`
avec Piper, NumPy, ONNX Runtime et FFmpeg. L’option `--wave 1` régénère une
vague seule. Chaque modèle requiert son fichier `.onnx.json` à côté du
`.onnx`.

L’option `--selection` génère les répliques de sélection avec les mêmes
locuteurs et traitements. Les textes bilingues figurent dans
`apps/web/src/lib/fighting/audio/selectionLines.json`.

L’option `--rivals` génère les échanges contextuels depuis
`apps/web/src/lib/fighting/presentation/rivalExchanges.json`, qui contient les
repères du manga et de l’anime. Pour ne rebâtir qu’un duel, ajouter
`--pair chrollo--kurapika`.
