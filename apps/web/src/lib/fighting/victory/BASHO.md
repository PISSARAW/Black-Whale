# Basho — Le Dernier Haïku

La cinématique dure vingt-cinq secondes et utilise les modèles et l’arène du
duel. Basho tourne le dos à son adversaire et lève les yeux pendant que le bruit
ambiant s’éteint. De 3 à 9 s, le pinceau écrit le haïku et l’aura monte. L’image
prend le grain d’une estampe.

Basho esquive la dernière attaque et porte un seul coup de poing à 14,2 s.
L’impact achève le passage au noir et blanc. Le brasier rend la couleur aux
flammes à 14,63 s et la silhouette se résorbe progressivement en braises.
Le poète lâche la feuille à 19,4 s, la regarde se consumer, range le pinceau
et prononce sa réplique. Le verdict apparaît à 23,83 s.

Le nouveau haïku appartient à la mise en scène après verdict. La démo obtient
son K.-O. natif en continu avec la composition de feu déjà disponible dans le
moteur. En jeu, la séquence emprunte les deux modèles à la scène de combat
et restaure leurs poses, matériaux et visibilités à chaque image.

La démo `demos/fighting-showcase/basho-fatality.html` accepte les paramètres
`target`, `stage`, `side=opponent` et `reduced`. Depuis `apps/web`,
`node scripts/render-basho-fatality.mjs --inspect` vérifie les plans. La
commande sans `--inspect` exporte la vidéo 1080p30. Depuis la racine,
`node apps/web/scripts/compose-basho-fatality.mjs` produit les pistes française
et anglaise et assemble la vidéo française si le rendu est disponible.
