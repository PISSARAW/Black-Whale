---
titre: Le spoiler
etage: 1
couvre:
  - packages/canon-engine/src/spoiler/**
  - apps/web/src/lib/server/spoiler.ts
  - apps/web/src/lib/server/httpCache.ts
  - apps/web/src/lib/server/ability-visibility.ts
  - apps/web/src/routes/spoiler-limit/**
  - apps/web/src/hooks.server.ts
  - apps/web/src/routes/+layout.server.ts
  - apps/web/src/lib/server/effectiveLimit.ts
  - apps/web/src/lib/server/playable-visibility.ts
depend-de: [01-le-canon, 09-la-facade-web]
revu-le: 2026-12-31
empreinte: ff187c7
decisions: [adr-001, adr-006]
---

# Le spoiler

> La limite de lecture s’applique aux données envoyées par le serveur. Elle doit résister à une URL copiée, au retour vers un ancien favori et au partage d’un cache entre lecteurs.

## Du formulaire à la réponse

1. [Le formulaire commun](../../apps/web/src/routes/spoiler-limit/README.md) envoie le choix à [la route POST](../../apps/web/src/routes/spoiler-limit/+server.ts). La route réserve une révision avant de lire les données du formulaire.
2. [La gestion du cookie](../../apps/web/src/lib/server/spoiler.ts) retient la révision valide la plus récente. Les anciennes clés restent lisibles jusqu’au prochain enregistrement. L’effacement a sa propre révision, pour qu’une réponse retardée ne rétablisse pas l’ancien choix.
3. [Le layout](../../apps/web/src/routes/+layout.server.ts) fournit `spoilerFilter` au bandeau et un [catalogue jouable](../../apps/web/src/lib/server/playable-visibility.ts) adapté. Sa présence ne remplace jamais le contrôle d’une ressource demandée directement.
4. [Le moteur canonique](../../packages/canon-engine/src/spoiler/index.ts) produit des filtres de requête et des prédicats en mémoire. Chaque chargement applique les restrictions avant de sérialiser son résultat.
5. [Le hook web](../../apps/web/src/hooks.server.ts) vérifie l’accès aux modes concernés et applique [la politique de cache](../../apps/web/src/lib/server/httpCache.ts) aux réponses dépourvues de directive explicite.

## Décisions à conserver

| Cas rencontré                                                                                                       | Conséquence                                                                                                                                                                                                                   |
| ------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Limite absente                                                                                                      | Accès sans plafond de chapitre. Le layout représente l’absence par `null`, les fonctions serveur par `undefined`.                                                                                                             |
| Chapitre zéro                                                                                                       | Limite valide, même en dessous du premier chapitre du catalogue. Conserver zéro dans le traitement des valeurs par défaut.                                                                                                    |
| Saisie manuelle incomplète ou supérieure à la [borne du catalogue](../../apps/web/src/lib/server/effectiveLimit.ts) | Conserver le choix existant. Une synchronisation sans intention et avec une valeur vide signifie un effacement.                                                                                                               |
| Capacité connue du catalogue mais sans date vérifiable                                                              | [La visibilité des capacités](../../apps/web/src/lib/server/ability-visibility.ts) retient le chapitre déclaré, puis le premier usage daté à défaut. Si les deux manquent, masquer la capacité aux lecteurs ayant une limite. |
| Présence commencée avant la limite et terminée après                                                                | Conserver le début et masquer la fin. Voir [la projection du film](../../apps/web/src/lib/reconstruction/serverProjection.ts).                                                                                                |

## Les pièges

- Un cookie `httpOnly` évite de confier la lecture de la limite au JavaScript du navigateur. Les paramètres d’URL peuvent réduire les résultats d’une [perspective](../../apps/web/src/routes/reconstruction/perspective/+server.ts) sans élargir le droit de lecture.
- Le cache partagé des pages publiques porte `Vary: Cookie`. Les écritures et les chemins avec état personnel identifiés par la politique utilisent `no-store`. Une route qui définit son propre `Cache-Control` doit assurer elle-même l’isolation. [La stratégie](../../apps/web/src/routes/strategy/+page.server.ts) illustre le cas privé.
- Le contrôle d’un nom à l’écran ne protège ni les citations d’un chapitre futur ni les données incluses dans le HTML initial. Vérifier également le corps de la réponse et les liens accessibles.

## Vérifier

- Cookies concurrents, visibilité des capacités et séparation des lecteurs — `pnpm --filter @black-whale/web test src/routes/spoiler-limit src/lib/server/ability-visibility.test.ts src/lib/server/httpCache.test.ts`.
- Changement de limite et accès directs en anglais et en français — `pnpm test:e2e tests/spoiler-controls.spec.ts tests/spoiler-boundaries.spec.ts`.
