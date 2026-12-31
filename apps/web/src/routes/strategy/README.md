---
titre: Stratégie et progression de campagne
etage: 2
couvre:
  - apps/web/src/routes/strategy/**
depend-de: [07-les-modes, 08-le-spoiler]
revu-le: 2026-12-31
empreinte: a7dbd15
decisions: [adr-006]
---

# Stratégie et progression de campagne

[Les modes](../../../../../docs/carte/07-les-modes.md) · [Le spoiler](../../../../../docs/carte/08-le-spoiler.md)

**Entrée** — [La page serveur](+page.server.ts) choisit une opération autorisée, recherche le dernier événement à bord jusqu’à son chapitre, puis prépare l’état initial des factions. Cette réponse reste privée et hors cache.

**Limite** — Le chapitre du scénario borne le point de départ. Le lecteur peut avoir lu plus loin. La campagne et les décisions du joueur ne modifient jamais cet instant du récit.

## Où intervenir

- [La sélection des opérations](operations.ts) filtre les scénarios avant de résoudre le paramètre `scenario`. Un favori devenu inaccessible renvoie `404`.
- [La session](StrategySession.svelte.ts) relie les ordres du joueur aux [règles de stratégie](../../lib/strategy/rules.ts).
- [La reprise](campaign.ts) écarte provisoirement une sauvegarde contenant des résultats futurs. Garder cette sauvegarde intacte pour le retour du lecteur à son ancien seuil.

## Vérifier

[Les tests des opérations](operations.test.ts) contrôlent les favoris à chaque seuil. [Les tests de campagne](campaign.test.ts) vérifient la conservation des progrès ultérieurs et le déblocage de l’opération suivante.

`pnpm --filter @black-whale/web test src/routes/strategy`
