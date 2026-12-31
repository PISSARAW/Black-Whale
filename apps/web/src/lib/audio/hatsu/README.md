---
titre: Sons des techniques
etage: 2
couvre:
  - apps/web/src/lib/audio/hatsu/*.ts
depend-de: [04-le-nen]
revu-le: 2026-12-31
empreinte: 49f4492
decisions: [adr-006]
---

# Sons des techniques

Pour une activation, ouvrir `signature.ts`. L’identifiant de la technique détermine
sa signature. Pour l’accent associé au geste, suivre la correspondance de
`../siteHatsuAudio.ts` vers la famille concernée, par exemple `chains.ts` pour les chaînes.

## Début et fin d’un son

Les appelants passent par `../hatsuSounds.ts`. Une impulsion se termine avec son enveloppe.
Une aspiration, un moteur ou un vol se prolonge après le geste initial. `loops.ts` associe
à chacun un démarrage et un arrêt. `stopEveryHatsuLoop` les libère à la sortie.

La technique produit le son. Dans la visite, `../../tour/soundPlace.ts` choisit sa
position. Un autre mode peut réutiliser ce son avec sa propre sortie.

## Vérifier

`signature.test.ts` exige une signature stable pour chaque Hatsu publié.
`../ambient/mixerRouting.test.ts` vérifie le retour au routage précédent après une erreur.

[Carte de référence · Le Nen](../../../../../../docs/carte/04-le-nen.md)
