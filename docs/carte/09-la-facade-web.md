---
titre: La façade web
etage: 1
couvre:
  - apps/web/src/routes/**
  - apps/web/src/lib/server/**
  - apps/web/src/lib/i18n/**
  - apps/web/src/lib/seo/**
  - apps/web/src/lib/config/features.ts
  - apps/web/src/hooks.ts
  - apps/web/src/hooks.server.ts
depend-de:
  - 04-le-nen
  - 05-la-visite
  - 06-le-navire
  - 08-le-spoiler
  - 11-les-donnees
revu-le: 2026-12-31
empreinte: 3ebcd9b
decisions:
  - adr-001
  - adr-002
  - adr-006
---

# La façade web

> Suivre une URL publique du choix de la langue au premier affichage. Pour la liste des pages et des points d’entrée HTTP, consulter [les routes générées](../.gen/routes.md).

## Le trajet d’une requête

1. [Le routage partagé](../../apps/web/src/hooks.ts) reconnaît les éditions spécialisées des théories, de la visite et des guides. [La configuration générale](../../apps/web/src/lib/i18n/config.ts) conserve l’anglais sans préfixe et le français sous `/fr`. À chaque adresse correspond un chemin interne que le serveur et le navigateur doivent résoudre de la même façon.
2. [Le hook serveur](../../apps/web/src/hooks.server.ts) traite les limites de requêtes et l’accès aux modes avant le rendu. Il renseigne aussi la langue du document et la politique de cache par défaut.
3. [Le chargement racine](../../apps/web/src/routes/+layout.server.ts) fournit les données communes, dont les options jouables visibles et la limite du lecteur. [Les routes](../../apps/web/src/routes/README.md) ajoutent les données propres à la page.
4. [Le layout](../../apps/web/src/routes/+layout.svelte) garde les commandes partagées. Une page qui change de scène peut réutiliser son catalogue sans recharger tout le document. Voir [le navire](../../apps/web/src/routes/ship/README.md).

## Où placer une modification

| Besoin                                                            | Point d’entrée                                                                                                                       | Limite                                                                                               |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------- |
| Lire une donnée protégée ou interroger la base                    | [Chargement serveur de la stratégie](../../apps/web/src/routes/strategy/+page.server.ts)                                             | Ne transmettre que les champs visibles et sérialisables.                                             |
| Résoudre des paramètres publics en fonction des données du parent | [Chargement universel d’Arena](../../apps/web/src/routes/arena/+page.ts)                                                             | Le même code peut être exécuté dans le navigateur. Les secrets et modules serveur en restent exclus. |
| Traduire une projection serveur                                   | [Adaptateur de chargement](../../apps/web/src/lib/server/localized-load.ts)                                                          | Conserver les identifiants canoniques lorsque les libellés changent de langue.                       |
| Traiter un formulaire commun à toutes les pages                   | [Limite de lecture](../../apps/web/src/routes/spoiler-limit/+server.ts)                                                              | Vérifier les entrées et la destination de retour côté serveur.                                       |
| Décrire une page publique                                         | [Schémas de référencement](../../apps/web/src/lib/seo/schema.ts) et [plan du site](../../apps/web/src/routes/sitemap.xml/+server.ts) | Les variantes temporaires ou dépendantes du lecteur ne sont pas toutes des pages à indexer.          |
| Retirer provisoirement une commande                               | [Fonctionnalités publiques](../../apps/web/src/lib/config/features.ts)                                                               | La désactivation d’une commande ne constitue jamais une autorisation d’accès aux données.            |

## Les pièges

- Une route peut être appelée directement avant toute navigation interne. Vérifier la [limite de lecture](08-le-spoiler.md) sur le chargement du détail et dans les réponses auxiliaires, y compris les comparaisons et les recherches.
- Une réponse avec une directive de cache explicite conserve cette directive. Lorsqu’une donnée dépend d’un compte, vérifier qu’aucun cache partagé ne puisse réutiliser la réponse.
- Le HTML initial peut déjà contenir la cible d’un fragment alors que la navigation SvelteKit ne l’a pas encore traitée. [Le parcours des dossiers](../../tests/archive-dossiers.spec.ts) vérifie que la chronologie a réellement reconnu la référence.

## Vérifier

1. Traductions et référencement — `pnpm --filter @black-whale/web test src/lib/i18n src/lib/seo`.
2. Contrats SvelteKit — `pnpm --filter @black-whale/web typecheck`.
3. Navigation au clavier et sur écran tactile — `pnpm test:e2e tests/navigation-focus.spec.ts tests/archive-dossiers.spec.ts`.

Pour créer un nouvel écran, suivre [Ajouter une route web](../geste/une-route.md).
