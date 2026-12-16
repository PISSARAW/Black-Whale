# Vérifier l’équilibrage de Black Whale Clash

Depuis la racine du dépôt, après installation des dépendances et synchronisation de SvelteKit, exécuter `pnpm test:balance:clash`. La commande lance quatre processus et écrit `clash.json` dans le dossier `FIGHT_BALANCE_OUTPUT`, par défaut `/tmp/black-whale-fighting-balance`.

## Protocole

Les 40 combattants forment 780 paires hors miroir. Dans chaque paire, chacun attaque à son tour avec un coup léger debout puis un coup léger bas. Les 3 120 essais utilisent le moteur à 60 Hz en entraînement, au coin droit, à six unités de distance, avec santé infinie, aura limitée et interactions du décor désactivées.

Après trois touches, le défenseur maintient la garde adaptée. Chaque essai s’arrête à la première garde ou parade, au plus tard après 180 pas. La commande échoue si une direction ou un coup manque, si un essai est dupliqué, si le défenseur subit une quatrième touche avant de défendre ou si la défense attendue manque.

## Interpréter le rapport

- `rows` contient les résultats par attaquant, défenseur et coup. `guardAt` mesure la frame du premier contact défendu depuis le début de l’essai. Ce nombre inclut les attaques initiales.
- `missing` et `failures` isolent les essais manquants et les résultats hors limites. Rejouer le cas en entraînement avant de modifier les valeurs de combat.
- `moves` recense les coups, les ouvertures de signature et les suites contextuelles. `uncovered` signale toute entrée sans conseil français ou anglais et provoque un échec. Les indications de garde dépendent du coup. Les conseils particuliers portent sur le mécanisme de la technique.
- Les fenêtres après garde supposent un contact dès la première frame active. La portée et les annulations restent déterminantes.

Ce protocole contrôle la sortie de pression. Il ne mesure ni les chances de victoire, ni la réussite de chaque conseil en situation réelle. Pour observer les séquences longues et les deux coins, conserver également le rapport historique de 360 pas.
