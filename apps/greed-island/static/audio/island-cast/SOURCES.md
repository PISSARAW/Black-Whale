# Voix françaises de Greed Island

Les aperçus du registre et les répliques prononcées lors des interactions
sont synthétisés hors ligne avec [Kokoro v1.0][model] via [kokoro-onnx][runtime].
La prononciation utilise les phonèmes français d’eSpeak NG. Le registre associe
le timbre français `ff_siwis` à d’autres styles de la banque Kokoro pour varier
les voix. Chaque personnage conserve le même profil dans ses aperçus et ses
répliques. Le jeu sélectionne les passages de `kokoro-fr.mp3` au moment de la
lecture. Les interactions sans réplique gardent leur ambiance sonore.

Pour régénérer la banque, installer `kokoro-onnx==0.6.1` et placer FFmpeg dans
le `PATH`. Télécharger `kokoro-v1.0.fp16.onnx` et `voices-v1.0.bin` depuis la
[distribution ONNX du projet][release], puis lancer depuis la racine du dépôt.

```sh
python apps/greed-island/scripts/build-cast-voices.py chemin/kokoro-v1.0.fp16.onnx chemin/voices-v1.0.bin
```

[model]: https://huggingface.co/hexgrad/Kokoro-82M
[runtime]: https://github.com/thewh1teagle/kokoro-onnx
[release]: https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.1
