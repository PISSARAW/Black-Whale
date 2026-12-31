---
titre: Interface de reconstitution
etage: 2
couvre:
  - apps/web/src/lib/components/reconstruction/*.svelte
depend-de: [07-les-modes]
revu-le: 2026-12-31
empreinte: 898db6b
decisions: [adr-006]
---

# Interface de reconstitution

Pour un panneau qui masque la carte, ouvrir `ReconstructionWorkspace.svelte`.
Le cadre de lecture y coordonne les commandes et le plein écran. Le déplacement
et le zoom du plan relèvent de `ReconstructionViewport.svelte`.

## Séparer le montage de l’histoire

`ReconstructionTimeline.svelte` présente les étapes du récit.
`ReconstructionV3Scene.svelte` utilise la scène de visite pour adopter le point
de vue d’un témoin. Une modification locale du montage doit pouvoir être comparée
au déroulement publié, puis abandonnée sans modifier les faits.

## Vérifier

`tests/reconstruction-navigation.spec.ts` suit un personnage et change de date sans
recharger les données. `tests/reconstruction-film.spec.ts` couvre la reprise d’un
montage partagé, la lecture inversée et le retour au récit initial sur mobile.

[Carte de référence · Les modes](../../../../../../docs/carte/07-les-modes.md)
