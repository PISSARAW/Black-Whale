import { buildBiohazardCuffs } from '@black-whale/scene-kit/tour/biohazardCuffsModel'
import { buildEmittedFist, REMOTE_PUNCH_COLOUR } from '@black-whale/scene-kit/tour/emittedFistModel'
import { buildGrimmelArrow, buildRisingSun } from '@black-whale/scene-kit/tour/emittedHatsuModels'
import { buildObjectApparition } from '@black-whale/scene-kit/tour/apparitionObjectView'
import { buildBasicApparition } from '@black-whale/scene-kit/tour/apparitionBasicView'
import { buildMangaPropApparition } from '@black-whale/scene-kit/tour/apparitionMangaPropView'
import { buildGelSnakeStrike } from '@black-whale/scene-kit/tour/gelSnakeHead'
import { buildAntennaApparition } from '@black-whale/scene-kit/tour/antennaModel'
import { buildCrossGameCard } from '@black-whale/scene-kit/tour/crossGameCardModel'
import type { Apparition, ApparitionKind } from '@black-whale/scene-kit/tour/apparition'
import type { BasicApparitionContext } from '@black-whale/scene-kit/tour/apparitionBasicView'

type Build = (seen: Apparition, context: BasicApparitionContext) => unknown
const source = (kind: ApparitionKind, colour: number, build: Build) => ({
  apparitionKind: kind,
  colour,
  stage: 0,
  build,
})
export const EXTRA_VISIT_MODELS = {
  'paper-doll': source('paper', 0xefe7d9, buildObjectApparition),
  'sun-mark': source('sun-mark', 0xffcc55, buildBasicApparition),
  'moon-mark': source('moon-mark', 0xc7d9e9, buildBasicApparition),
  'bungee-gum': source('gum', 0xf06bb5, buildObjectApparition),
  'priest-staff': source('staff', 0x4a3934, buildMangaPropApparition),
  'snake-arm': source('snake', 0x14141a, (_seen, context) => buildGelSnakeStrike(context)),
  'black-voice-antenna': source('antenna', 0x9ebaa8, buildAntennaApparition),
  'biohazard-cuffs': source('animal-object', 0xaaaeb3, buildBiohazardCuffs),
  'controlled-bird': source('bird', 0x8f9ba7, buildBasicApparition),
  'cross-game-card': source('card', 0xf0c94d, (seen, context) => {
    const face = buildCrossGameCard(context.THREE, {
      size: seen.size,
      index: seen.stage,
      glow: context.glow,
    })
    face.material.side = context.THREE.DoubleSide
    context.root.add(face)
  }),
  'emitted-fist': source('mark', REMOTE_PUNCH_COLOUR, (_seen, context) =>
    context.root.add(buildEmittedFist(context.THREE, context.skin)),
  ),
  'grimmel-arrow': source('mark', 0xf7e27d, (_seen, context) =>
    context.root.add(buildGrimmelArrow(context.THREE, context.skin)),
  ),
  'rising-sun': source('mark', 0xfff3b4, (_seen, context) =>
    context.root.add(buildRisingSun(context.THREE, context.skin)),
  ),
}
