---
titre: Activation et présentation du Nen
etage: 2
couvre:
  - apps/web/src/lib/nen/*.ts
  - apps/web/src/lib/nen/*.svelte
depend-de: [04-le-nen]
revu-le: 2026-12-31
empreinte: f7f8dac
decisions: [adr-006]
---

# Activation et présentation du Nen

Ouvrir `hatsuState.ts` pour une activation refusée ou une technique restée active
après navigation. `loadout.ts` relie la sélection globale aux techniques qu’un
mode peut équiper. Les composants de présentation sont accessibles par `index.ts`.

## Distinguer équipement et action

Une salle peut restreindre les familles de techniques admises. La sélection doit
respecter cette restriction à l’activation, y compris si elle vient d’un autre écran.
La salle libère sa restriction au départ du joueur. Équiper une technique et lancer
une commande sur une cible restent deux gestes distincts.

## Vérifier

`hatsuGate.test.ts` couvre l’absence de restriction et le refus d’une technique
incompatible. `controls.test.ts` garde une touche non ambiguë par action.
`tests/morena.spec.ts` vérifie que la table rend l’accès aux autres techniques
et arrête sa propre horloge après navigation.

[Carte de référence · Le Nen](../../../../../docs/carte/04-le-nen.md)
