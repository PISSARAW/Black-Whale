---
titre: Ordres et résolution des tours de stratégie
etage: 2
couvre:
  - apps/web/src/lib/strategy/*.ts
depend-de: [07-les-modes]
revu-le: 2026-12-31
empreinte: a8024da
decisions: [adr-006]
---

# Ordres et résolution des tours de stratégie

Pour un ordre refusé, ouvrir `rules.ts` et vérifier le coût du plan complet.
Pour une unité qui ne parvient pas à destination, suivre `findStrategyRoute` dans
`movement.ts`. Les appartements royaux s’appuient sur les connexions de la visite.

## Résoudre les deux plans

`resolveSimultaneousOrders` dans `simultaneous.ts` confronte les plans des deux
camps avant de déclencher les réactions conditionnelles. Permuter les ordres dans
la liste ne doit pas conférer un avantage. Vérifier également l’âge des observations
quand une décision s’appuie sur des renseignements reçus au tour précédent.

## Vérifier

`simultaneous.test.ts` inverse les ordres et vérifie le déclenchement de la garde.
`movement.test.ts` ferme un passage et contrôle l’itinéraire.
`rules.test.ts` couvre le budget des plans mixtes et la perte de précision des observations.

[Carte de référence · Les modes](../../../../../docs/carte/07-les-modes.md)
