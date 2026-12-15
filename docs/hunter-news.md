# Hunter News

Le déploiement ajoute une page FR et EN et la rubrique Hunter News dans Discover et Hunter Alerts. Il n’installe aucune tâche et ne contacte jamais X à la demande d’un visiteur. Une règle Hunter Alerts reste locale au navigateur. Le site vérifie les alertes toutes les cinq minutes dans un onglet visible. La détection horaire et la validation humaine s’ajoutent à ce délai.

## Avant toute collecte

1. Obtenir l’accès officiel et vérifier que le cas déclaré à X couvre la veille éditoriale d’un compte public, le modèle économique du site, le stockage temporaire d’identifiants, les liens publics et les alertes. Documenter la réponse, les limites et le budget. Les lectures de contrôle peuvent être facturées même si rien de nouveau ne paraît. Ne pas activer en cas de doute.
2. Désigner le responsable, documenter la base légale et la nécessité du traitement. Si l’intérêt légitime est retenu, consigner la mise en balance. Prévoir l’information de la personne concernée conformément à l’article 14 du RGPD ou justifier toute exception applicable. La seule publication d’une notice ne suffit pas nécessairement.
3. Publier la notice et un contact professionnel suivi. Décrire finalité, source, catégories, destinataires et transferts éventuels, délais de suppression, droits et recours auprès de la CNIL. Vérifier également l’information des visiteurs sur le stockage local et les notifications.
4. Confirmer l’identité du compte à partir d’une source officielle et vérifier son identifiant numérique par la recherche d’utilisateur de l’API X. En cas de changement de nom ou de statut, suspendre la veille et revoir le cas d’usage.

Références à revalider lors de la mise en service : [politique développeur X](https://docs.x.com/developer-terms/policy), [accord développeur](https://docs.x.com/developer-terms/agreement), [RGPD](https://eur-lex.europa.eu/eli/reg/2016/679/oj?locale=fr), [recommandations de la CNIL](https://www.cnil.fr/sites/default/files/2024-06/recommandations_reutilisateurs_donnees_publiees_sur_internet.pdf).

## Configuration facultative sur le serveur Docker

Après accord, créer hors dépôt le fichier shell de confiance `/etc/black-whale/hunter-news.env`, propriétaire root, mode 0600. Le script le charge dans un shell privilégié. N’y mettre que les cinq affectations ci-dessous avec des valeurs entre apostrophes.

- `X_BEARER_TOKEN` est le jeton applicatif de lecture. Le fournir uniquement au processus de collecte.
- `TOGASHI_X_ID` est l’identifiant vérifié du compte `@Un4v5s8bgsVk9Xp`.
- `HUNTER_NEWS_APPROVED_UNTIL` est la date limite ISO 8601 UTC choisie pour la prochaine revue, au plus tard à l’expiration de l’autorisation. Cette valeur ne prouve aucun accord.
- `HUNTER_NEWS_CONTACT` est l’adresse professionnelle publique pour les demandes de retrait.
- `HUNTER_NEWS_NOTICE` est l’URL HTTPS publique de la notice, sans secret.

Depuis la racine du dépôt déployé, lancer une première fois `sh infrastructure/hetzner/hunter-news.sh poll`. Ce premier passage vérifie le compte et initialise la date de départ sans reprendre l’historique. Adapter ensuite le chemin de `infrastructure/hetzner/hunter-news.cron.example` et installer la tâche horaire sous un nom sans extension dans `/etc/cron.d`. Vérifier le routage local des sorties cron pour que la rédaction voie les compteurs et les erreurs. Une seule machine coordonne les commandes avec flock.

## Circuit de validation

- Exécuter `sh infrastructure/hetzner/hunter-news.sh list` sur un terminal privé. Lire les publications sur X et vérifier leur contexte. Ignorer les messages personnels, la santé, la localisation, les tiers et les contenus ambigus. Aucun texte, média, commentaire ou traduction du post ne doit être publié.
- Pour une actualité professionnelle vérifiée, lancer `sh infrastructure/hetzner/hunter-news.sh approve ID manuscript`. Les autres catégories sont `illustration` et `publication`. Les libellés bilingues sont fixes. Aucun ne confirme une date de reprise. Le lien externe peut contenir des spoilers.
- Retirer immédiatement une référence avec `sh infrastructure/hetzner/hunter-news.sh remove ID`. En cas d’opposition générale, d’incertitude ou de révocation, arrêter le cron puis lancer `sh infrastructure/hetzner/hunter-news.sh purge` et supprimer les secrets. Répondre aux demandes par le canal privé prévu. Une notification déjà reçue ne peut pas être rappelée.

## Conservation et incidents

L’API peut transmettre du texte en mémoire. Seuls l’identifiant et la date source, puis la catégorie et la date de validation, figurent dans les entrées du fichier privé `/var/lib/black-whale/state/hunter-news/state.json`. Exclure ce répertoire des sauvegardes. Les liens ne sont accessibles sur la page publique qu’après validation. Les données en attente expirent après 24 h et les brèves après sept jours à partir de la publication initiale. Le nettoyage physique a lieu au prochain passage. En cas d’arrêt, purger explicitement le fichier.

Chaque passage contrôle les références et le caractère public du compte. Une erreur de collecte masque les brèves. Sans passage réussi, elles cessent d’être servies au plus tard après deux heures. La reprise couvre au maximum les dernières 24 heures et le fichier contient au plus 100 entrées. Le site ne contourne ni quota ni indisponibilité. Tester la configuration sur le serveur avant installation du cron. Les tests automatisés du dépôt utilisent des réponses X simulées.
