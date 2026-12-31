---
titre: audio
etage: 2
couvre:
  - apps/web/src/lib/audio/**
depend-de: [05-la-visite]
revu-le: 2026-08-13
empreinte: f798985
decisions: [adr-006]
---

# `apps/web/src/lib/audio` — sons du site

**Promet :** fournir tous les sons du site via Web Audio API ; le concert de Melody est l'unique enregistrement original servi.
**Refuse :** de charger des samples tiers ou de déléguer à un moteur audio tiers.
**Entrées publiques :** `apps/web/src/lib/audio/hatsuSounds.ts`, `apps/web/src/lib/audio/nenSounds.ts`, `apps/web/src/lib/audio/steps.ts`, `apps/web/src/lib/audio/ambient.ts`, `packages/scene-kit/src/audio/space.ts`, `packages/scene-kit/src/audio/output.ts`, `packages/scene-kit/src/audio/veil.ts`, `apps/web/src/lib/audio/nen/perception.ts`.
**Carte :** [05 la visite](../../../../../docs/carte/05-la-visite.md)

## Découpage

| Groupe         | Fichiers                                                                        | Responsabilité                                                 |
| -------------- | ------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Contexte       | `packages/scene-kit/src/audio/context.ts`                                       | L'unique `AudioContext` du navire, jamais fermé                |
| Sortie         | `packages/scene-kit/src/audio/output.ts`                                        | Trois faders (musique, navire, techniques) et limiteur         |
| Voile          | `packages/scene-kit/src/audio/veil.ts`                                          | Ce que le Gyo ferme : le monde ordinaire, pas le Nen           |
| Perception Nen | `apps/web/src/lib/audio/nen/**`                                                 | Bourdonnement de l'aura, キィン d'entrée, profil par technique |
| Espace         | `packages/scene-kit/src/audio/space.ts`, `packages/scene-kit/src/audio/ears.ts` | Position de l'oreille, cap et tangage, occlusion, variation    |
| Synthèse       | `packages/scene-kit/src/audio/hatsu/synth.ts`                                   | Helpers de bruit filtré, d'oscillateurs et d'enveloppes        |
| Hatsu one-shot | `apps/web/src/lib/audio/hatsu/*.ts`, `apps/web/src/lib/audio/hatsuSounds.ts`    | Sons des techniques (impact, chaîne, bête, refus…)             |
| Ambiance       | `apps/web/src/lib/audio/ambient.ts`, `apps/web/src/lib/audio/ambient/**`        | Boucles de fond, musique du site, atmosphère du navire         |
| Pas            | `apps/web/src/lib/audio/steps.ts`, `apps/web/src/lib/audio/steps/**`            | Son des pas selon le matériau                                  |
| Environnement  | `packages/scene-kit/src/audio/steps/environment.ts`                             | Moteurs et mer : boucles continues, placées en 3D              |
| Nen            | `apps/web/src/lib/audio/nenSounds.ts`                                           | Sons génériques liés au Nen (aura, etc.)                       |
| UI mode        | `apps/web/src/lib/audio/infiltrationHatsuSounds.ts`                             | Sons spécifiques au mode infiltration                          |

## Invariants

- Les sons interactifs sont synthétisés côté client. L'unique asset audio est l'interprétation originale complète du concert de Melody, routée dans le contexte et les bus communs.
- **Un seul `AudioContext`**, dans `packages/scene-kit/src/audio/context.ts`, jamais fermé : c'est lui qui permet à une technique d'entrer dans la réverbération de la salle, calculée par la marche. Personne n'appelle `new AudioContext`.
- Tout se termine sur un bus de `packages/scene-kit/src/audio/output.ts`, jamais sur `destination` : c'est là que sont le limiteur et les trois faders.
- `apps/web/src/lib/audio/hatsu/` contient uniquement des sons one-shot ; les boucles continues vivent dans `apps/web/src/lib/audio/ambient.ts` — sauf les deux que le navire fait lui-même, moteurs et mer, qui sont dans `packages/scene-kit/src/audio/steps/environment.ts` parce qu'elles appartiennent à la marche et non à la bande-son.
- Un one-shot se branche sur `emissionTarget`, pas sur `g.muffle` : il est alors placé, occulté et envoyé dans la salle sans le savoir. Les boucles, elles, restent sur le mixeur — elles survivent à la salle où elles ont commencé.
- Les deux bruits continus du navire — les moteurs et la mer — sont sur le bus `walk` et non `ambient` : c'est le vaisseau, pas la bande-son. Ils passent par le `muffle` de la marche, donc une technique qui scelle l'ouïe les scelle aussi, et ils ne traversent jamais les convolveurs : ils n'arrivent pas de la salle, ils la traversent.
- Une seule rotation d'oreille, dans `packages/scene-kit/src/audio/ears.ts` : cap **et** tangage. Personne ne réécrit la trigonométrie, et personne n'appelle `AudioListener.setOrientation` — l'auditeur reste à l'origine et toutes les sources sont placées relativement à lui.
- Le niveau d'une source continue vient de la courbe d'élévation (`hullRumble`, `seaOutside`), jamais du modèle de distance du `PannerNode` : le panner ne donne qu'une direction, `rolloffFactor` est à zéro. Doser deux fois, c'est doser faux.
- **Le voile ne touche jamais le bus `effects`.** `packages/scene-kit/src/audio/veil.ts` s'insère entre les faders `ambient` / `walk` et le limiteur : quand le visiteur met de l'aura dans ses yeux, c'est le navire qui s'éloigne et non l'aura qui monte. Un voile posé sur tout serait un bouton de volume.
- Le lit du Nen (`apps/web/src/lib/audio/nen/bed.ts`) est construit une fois par contexte et **jamais reconstruit** : il vit au fond de son fader entre deux auras. Un lit rebâti à chaque changement d'état claque à chaque changement d'état.
- Deux axes séparés, tirés de l'anime : le **voile** est la perception (Gyo en haut), la **pression** est la sortie (Ko en haut). Les fondre en une seule intensité ferait que le Ren étouffe le navire, ce qui est faux deux fois.
- Le Zetsu ne s'étouffe pas, il **rend** le monde : `apps/web/src/lib/audio/nen/perception.ts` ne le compose pas du tout, le voile s'ouvre et le lit tombe.
- Chaque `TourReport` de la visite a un son dédié — `apps/web/src/lib/tour/reportSound.ts` — et une position — `apps/web/src/lib/tour/soundPlace.ts`.

## Ajouter un son ici

1. Identifier la famille : `apps/web/src/lib/audio/hatsu/impacts.ts`, `apps/web/src/lib/audio/hatsu/chains.ts`, `apps/web/src/lib/audio/hatsu/refusals.ts`, `apps/web/src/lib/audio/hatsu/beasts.ts`.
2. Si aucune famille ne convient, créer un nouveau fichier dans `apps/web/src/lib/audio/hatsu/`.
3. Le son doit être basé sur le manga, l'anime ou le geste. Les nouveaux effets sont synthétisés ; l'enregistrement original du concert de Melody reste l'unique exception.
4. Mapper le rapport dans `apps/web/src/lib/tour/reportSound.ts`.
5. Vérifier : `pnpm --filter @black-whale/web test tour/`.
