---
titre: Intégration et déploiement
etage: 2
couvre:
  - .github/workflows/**
depend-de: [12-l-exploitation]
revu-le: 2026-12-31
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

## Distinguer une livraison d’un passage sans changement

Le workflow peut se terminer correctement sans réinstaller une version déjà active ou dépassée. Il refuse aussi une version qui perdrait la configuration de journalisation attendue par Caddy. Lire le journal du travail, comparer la révision de l’image et vérifier la santé publique. La [carte d’exploitation](../../docs/carte/12-l-exploitation.md) décrit les contrôles après publication.
