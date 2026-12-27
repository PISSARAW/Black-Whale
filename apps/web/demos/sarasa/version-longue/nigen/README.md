# Nigen des séquences 01 à 03

La source de chaque pose est le SVG autonome du Sakuga Shūsei V1 et, pour les poses 3D, sa passe de trait PNG et ses repères JSON. Les scripts lisent les fichiers dans le dossier de production et écrivent dans le dossier Nigen voisin. La génération prend aussi les titres, le son et les focales dans les plans V2. Une assertion vérifie que le résultat correspond au minutage du Shūsei.

Depuis ce répertoire, avec Playwright du projet et Chrome disponibles, exécuter les commandes suivantes.

```sh
deps=$(mktemp -d)
npm install --prefix "$deps" --no-audit --no-fund potrace@2.1.8 pngjs@7.0.0
NODE_PATH="$deps/node_modules" node nettoyer.cjs
node finitions.cjs
python3 planches.py
python3 verifier.py
node imprimer.cjs
```

Pour isoler une clé, ajouter son numéro à la commande de nettoyage puis relancer les finitions. La commande `node controle.cjs 1109 1525` rend deux vignettes dans le dossier temporaire du système sous macOS. Les masques de tracé reposent sur la palette de la V1. Recontrôler les seuils et les coordonnées de la roue si le rendu source change.
