# Coordination compétitive

Une instance Node possède les salons PvP en mémoire et les fichiers durables du
répertoire `CLASH_DATA_DIR`. Le volume doit persister entre redémarrages. Plusieurs
workers écrivains ne sont pas pris en charge : utiliser un seul coordinateur.

Les identités sont authentifiées par `clashSeasons.identify`. Les jetons de place
et les sondes de connexion restent en mémoire ; ils ne sont jamais publiés dans
l’historique. Les événements terminaux proviennent du registre autoritaire.

Le journal durable précède l’attribution Elo. Un reçu permet de retenter celle-ci
sans compter deux fois une série, y compris au changement de mois. Un redémarrage
conserve les scores validés et interrompt sans vainqueur le match encore en cours.
Les participants peuvent le rejouer avec les règles ordinaires, sans restaurer
un corps depuis une vue privée du navigateur.

## Choix d’un adversaire

La recherche commence dès la première mesure. Le navigateur interroge la file
toutes les trois secondes et renouvelle la mesure après neuf secondes. Le serveur
écarte les mesures de plus de trente secondes. Un renouvellement refusé suspend
l’appariement jusqu’à la prochaine mesure valide. Une absence de plus de quinze
secondes fait expirer le ticket.

La file exige la même catégorie, deux comptes distincts et des limites de
lecture compatibles. La somme des deux derniers allers-retours serveur doit
respecter le plafond des deux joueurs. En classé, l’écart Elo admissible démarre
à 150 et augmente de 25 toutes les quinze secondes d’attente du plus ancien,
jusqu’à 400.

Parmi les adversaires admissibles, seuls ceux arrivés moins de dix secondes
après le plus ancien sont en concurrence. Aucun délai supplémentaire ne précède
la sélection. Le score le plus faible l’emporte, puis l’ancienneté en cas
d’égalité. Le score additionne trois termes.

- Le maximum entre le dernier aller-retour et la médiane des cinq dernières mesures disponibles, en millisecondes.
- La moyenne des écarts absolus entre mesures successives, ou zéro pour une mesure unique.
- En classé uniquement, la moitié de l’écart Elo.

Ces pondérations sont des choix de réglage. Les temps incluent le transport et
le traitement des requêtes. Ils ne mesurent pas la latence directe entre les
joueurs ni le délai entre la manette et l’écran. Seules les mesures propres
au joueur sont affichées. Les échantillons restent en mémoire.
