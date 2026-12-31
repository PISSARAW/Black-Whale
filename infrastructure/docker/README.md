---
titre: Services et images Docker
etage: 2
couvre:
  - infrastructure/docker/**
depend-de: [12-l-exploitation]
revu-le: 2026-12-31
empreinte: bb4dad0
decisions: [adr-006]
---

# Services et images Docker

Pour une panne de démarrage, ouvrir `infrastructure/docker/docker-compose.prod.yml` et suivre le service concerné jusqu’à son image et à son contrôle de santé. Le fichier `infrastructure/docker/docker-compose.yml` fournit la base de développement. Ses identifiants et son port local ne s’appliquent pas à la production.

## Publication

Le service ponctuel `migrate` exécute la séquence de `infrastructure/docker/Dockerfile.migrate`. La validation du canon précède les migrations Prisma et la publication du catalogue. En cas d’échec, lire les journaux de cette étape avant de toucher aux services HTTP.

Les images web, administration et Greed Island possèdent leurs propres sondes. Un état sain sur un service ne garantit pas la disponibilité des deux autres. Vérifier également la réponse du domaine public après passage par Caddy.

## Réseau et données persistantes

- `infrastructure/docker/Caddyfile` associe chaque hôte à son service. Le [déploiement](../hetzner/README.md) installe les fichiers de configuration des robots et recharge le proxy avec le fichier du dépôt.
- Le stockage de PostgreSQL et celui de Clash survivent au remplacement des images. Pour récupérer un historique de combats, suivre la [procédure Clash](../hetzner/clash-backups.md).
- `infrastructure/docker/backup.sh` produit les sauvegardes de la base applicative. Le profil facultatif `analytics` possède une base et une [procédure distinctes](../hetzner/analytics.md).

## Vérifier

Sur un hôte configuré, la commande suivante valide la composition sans afficher les valeurs résolues ni lancer les conteneurs.

```sh
docker compose --env-file .env.production -f infrastructure/docker/docker-compose.prod.yml config --quiet
```
