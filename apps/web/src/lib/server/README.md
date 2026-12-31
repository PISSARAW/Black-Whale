---
titre: Données destinées aux pages web
etage: 2
couvre:
  - apps/web/src/lib/server/*.ts
depend-de: [08-le-spoiler]
revu-le: 2026-12-31
empreinte: e728d94
decisions: [adr-006]
---

# Données destinées aux pages web

Pour une information visible trop tôt, commencer par `spoiler.ts`, puis ouvrir le
constructeur de la fiche concernée. `ability-visibility.ts` traite la révélation
d’une technique. `identity-records.ts` traite les occupations et les présences
d’un corps ou d’une conscience.

## Filtrer avant de transmettre

Un personnage peut déjà être connu alors que sa technique reste secrète. Le serveur
doit appliquer les seuils propres aux deux informations avant de fournir les données
aux composants. Masquer un élément à l’écran laisserait le reste de la réponse lisible.

Pour une fuite qui n’apparaît qu’au second chargement, contrôler `httpCache.ts`.
Une réponse construite avec une limite de lecture ne doit pas être partagée avec
un autre lecteur comme s’il s’agissait d’une page identique pour tous.

## Vérifier

`ability-visibility.test.ts` couvre la visibilité des techniques,
`identity-records.test.ts` masque les apparitions trop tardives et `httpCache.test.ts`
vérifie l’isolation des réponses.

[Carte de référence · Le spoiler](../../../../../docs/carte/08-le-spoiler.md)
