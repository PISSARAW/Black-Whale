# Aperçus vocaux de Greed Island

Les aperçus français lisent les descriptions originales des personnages du
registre. Ils ont été synthétisés avec [Piper et le modèle français MLS
medium](https://huggingface.co/rhasspy/piper-voices/blob/v1.0.0/fr/fr_FR/mls/medium/MODEL_CARD),
entraîné sur [Multilingual LibriSpeech](https://www.openslr.org/94/) sous
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

Les personnages déjà doublés dans Black Whale Clash réutilisent leurs
[extraits de sélection](../../../../web/static/audio/clash-voices/SOURCES.md).

Pour régénérer la banque, installer `piper-tts`, NumPy et ONNX Runtime,
disposer de FFmpeg dans le `PATH` et exécuter depuis la racine du dépôt
`python apps/greed-island/scripts/build-cast-voices.py /chemin/fr_FR-mls-medium.onnx`.
Le fichier `.onnx.json` doit se trouver à côté du modèle.
