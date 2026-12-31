---
titre: Rendu partagé des scènes
etage: 2
couvre:
  - packages/scene-kit/package.json
  - packages/scene-kit/src/**/*.ts
depend-de: [05-la-visite, 04-le-nen]
revu-le: 2026-12-31
empreinte: f24bcca
decisions: [adr-006]
---

# Rendu partagé des scènes

**Promet** de construire les figures, leurs poses et l’environnement sonore à partir des états fournis par les applications.
**Refuse** de choisir le chapitre accessible au lecteur ou de trancher l’issue d’un combat.
**Entrée publique** — [Sous-chemins du paquet](package.json).
**Carte** — [La visite](../../docs/carte/05-la-visite.md).

[Le profil humain](src/tour/humanProfiles.ts) traduit l’apparence déclarée en paramètres.
[La figure](src/tour/humanFigure.ts) construit le corps articulé. Une nouvelle posture
doit pouvoir animer ce corps sans reconstruire sa géométrie à chaque image.
Pour la position d’une source sonore, ouvrir [la spatialisation](src/audio/space.ts).

[Le test du corps en vue subjective](../../apps/web/src/lib/arena/selfBody.test.ts)
« does not draw the head the camera is inside » complète
[le test des poses](../../apps/web/src/lib/tour/humanFigure.test.ts)
« forwards locomotion poses and combat motion to the articulated rig ».

Lancer `pnpm --filter @black-whale/scene-kit typecheck` et
`pnpm --filter @black-whale/web test humanFigure selfBody`.
