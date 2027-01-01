---
titre: Intégration et déploiement
etage: 2
couvre:
  - .github/workflows/**
depend-de: [12-l-exploitation]
revu-le: 2027-01-01
empreinte: 2612211
decisions: [adr-006]
---

# Intégration et déploiement

Pour une version en retard, retrouver le SHA de la fusion dans la CI puis dans le déploiement associé. Deux exécutions successives sur la même branche peuvent se terminer dans l’ordre inverse.

## Où intervient chaque contrôle

- `.github/workflows/ci.yml` lance les contrôles du code, de la documentation, des migrations, des images et des parcours navigateur. Le workflow de couverture réutilisable vit dans `.github/workflows/coverage.yml`.
- Chaque lot de tests de bout en bout possède sa propre base PostgreSQL. Le drapeau `HUNTER_MAPS_TEST_DB` autorise la création de comptes pour cette base jetable uniquement. Conserver cette isolation lors d’une reproduction locale.
- `.github/workflows/deploy.yml` attend la fin de la CI de `main`. Seule une conclusion positive autorise le travail de déploiement. Le serveur lit le SHA validé dans `workflow_run.head_sha` et appelle le [script de production](../../infrastructure/hetzner/README.md).
- `.github/workflows/restore-drill.yml` éprouve la restauration sur une base créée pour le test. La vérification des sauvegardes réelles appartient au serveur.

## Affecter un scénario navigateur

Sans étiquette, Playwright exécute le parcours sur Chromium de bureau et WebKit mobile. Si une capacité est indispensable, ajouter une seule étiquette dans les options du test. La configuration [Playwright](../../playwright.config.ts) conserve deux passages par scénario.

| Étiquette            | Premier profil | Second profil   | Usage                                         |
| -------------------- | -------------- | --------------- | --------------------------------------------- |
| `@keyboard`          | chromium       | webkit-keyboard | Commandes de bureau au clavier et à la souris |
| `@chromium-keyboard` | chromium       | chrome-keyboard | Sous-titres natifs observés par CDP           |
| `@touch`             | mobile         | chrome-touch    | Interface tactile sur WebKit et Chromium      |
| `@chromium-touch`    | chromium       | chrome-touch    | CDP ou rendu ANGLE, bureau et tactile         |

Le [contrôle de l’inventaire](../../scripts/check-e2e-profiles.ts) compare les profils de chaque parcours avant le découpage. Les huit lots échouent si un scénario est ignoré ou si leur sélection est vide. En cas d’échec, consulter le rapport JSON du lot. Les tests de production restent dans leur configuration dédiée.

Pour reproduire un profil, lancer par exemple `pnpm test:e2e --project=webkit-keyboard` avec la base locale de test. Le serveur de test sélectionne les pistes locales MP4 et VTT pour les sous-titres.

## Distinguer une livraison d’un passage sans changement

Le workflow peut se terminer correctement sans réinstaller une version déjà active ou dépassée. Il refuse aussi une version qui perdrait la configuration de journalisation attendue par Caddy. Lire le journal du travail, comparer la révision de l’image et vérifier la santé publique. La [carte d’exploitation](../../docs/carte/12-l-exploitation.md) décrit les contrôles après publication.
