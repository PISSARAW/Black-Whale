import type { Ship } from '$lib/tour/blueprint'
import { floorOf } from '$lib/tour/blueprint'
import { type Apparition } from '$lib/tour/apparitions'
import { lightPassengers } from '$lib/tour/visitLighting'
import type { HumanPose } from '@black-whale/scene-kit/tour/humanAnimation'
import type { HumanFigure } from '@black-whale/scene-kit/tour/humanFigure'
import * as humanCarry from '$lib/tour/humanSceneCarry'
import { styleNenCreature } from '@black-whale/scene-kit/tour/nenCreatureFigure'
import { PortalRenderer } from '$lib/tour/PortalRenderer'
import { buildBasicApparition } from '@black-whale/scene-kit/tour/apparitionBasicView'
import { buildAntennaApparition } from '@black-whale/scene-kit/tour/antennaModel'
import { buildObjectApparition } from '@black-whale/scene-kit/tour/apparitionObjectView'
import { buildWormPortal } from '@black-whale/scene-kit/tour/apparitionPortalView'
import { batchNenModel } from '@black-whale/scene-kit/tour/nenModelBatch'
import { buildRoyalBeastApparition } from '@black-whale/scene-kit/tour/apparitionRoyalBeastView'
import { buildBiohazardApparition } from '@black-whale/scene-kit/tour/apparitionBiohazardView'
import { buildSupportBeastApparition } from '@black-whale/scene-kit/tour/apparitionSupportBeastView'
import { buildMangaPropApparition } from '@black-whale/scene-kit/tour/apparitionMangaPropView'
import { buildEmbellishmentApparition } from '$lib/tour/apparitionEmbellishmentView'
import { buildInsectApparition } from '$lib/tour/apparitionInsectView'
import { buildSnakeApparition } from '$lib/tour/apparitionSnakeView'
import { buildGuardianApparition } from '@black-whale/scene-kit/tour/apparitionGuardianView'
import { buildMechanicalApparition } from '@black-whale/scene-kit/tour/apparitionMechanicalView'
import { buildCrawlingApparition } from '@black-whale/scene-kit/tour/apparitionCrawlingView'
import { buildSpriteApparition } from '@black-whale/scene-kit/tour/apparitionSpriteView'
import { buildDragonApparition } from '@black-whale/scene-kit/tour/apparitionDragonView'
import { buildVowApparition } from '@black-whale/scene-kit/tour/apparitionVowView'
import { buildAnimalApparition } from '@black-whale/scene-kit/tour/apparitionAnimalView'
import { auraSightOf } from '@black-whale/scene-kit/tour/auraSight'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'
/**
 * One apparition on screen: the group it hangs in, and the key it was
 * built from, so a card that turns from blue to red is rebuilt and an
 * owl that has not changed is left alone.
 */
export type Shown = {
  key: string
  kind: Apparition['kind']
  root: import('three').Group
  /** The part that turns: a head, a card, a sigil. */
  turns: import('three').Object3D | null
  /** Where it hangs, before the hover is added to it. */
  y: number
  /** The middle of the room it swims, for the ones that do not stay put. */
  at: Vec2
  /** Its place in the shoal, so seven fish are not one fish drawn seven times. */
  stage: number
  /** How far it may get from `at`, in metres. */
  spread: number
  /** What it was built at, in metres: the coil's radius, for the snake. */
  size: number
  /** The deck it is on, for the arm that has to know whether you are on it. */
  tierId: string
  /** The far end, for a mouth of the tunnel. */
  pair: Apparition['pair']
  /** Whether the reticle may take hold of it. See `Apparition.pick`. */
  pick: boolean
  /** The disc the other end is rendered onto. */
  pane: import('three').Mesh | null
  /**
   * The way it was last looking, for the one that can stop looking.
   *
   * Survives a rebuild, which nothing else on a mesh does — see the
   * dealer in `driftApparitions`.
   */
  facing?: number
  /**
   * The middle it is actually working, for the one that is flown there.
   *
   * Everything else in this list is *put* somewhere: a mark goes up over
   * a room and a card is laid on a table, and both are where they are the
   * frame they are given. The insect is not put anywhere — it is sent,
   * and being told to look at something else is an order it has to cross
   * the room to obey. So it chases `at` rather than sitting on it.
   */
  flown?: import('three').Vector3
  /** Near and far representations of a shared human, when this is one. */
  humanLod?: { near: import('three').Group; far: import('three').Group }
  humanAnimate?: HumanFigure['animate']
  humanLocomotion?: ReturnType<typeof humanCarry.createLocomotion>
  humanPose?: HumanPose
  humanHeading?: number
  /** False only until the first authoritative position has been applied. */
  positioned?: boolean
}
import type { apparitionMaterials } from './apparitionMaterials'
const layers = [
  buildEmbellishmentApparition,
  buildInsectApparition,
  buildSnakeApparition,
  buildGuardianApparition,
  buildMechanicalApparition,
  buildCrawlingApparition,
  buildSpriteApparition,
  buildDragonApparition,
  buildVowApparition,
  buildAnimalApparition,
  buildRoyalBeastApparition,
  buildSupportBeastApparition,
  buildMangaPropApparition,
  buildBiohazardApparition,
]
export function apparitionBuilder(
  THREE: typeof import('three'),
  materials: ReturnType<typeof apparitionMaterials>,
  state: {
    visitor?: boolean
    ship: Ship
    portals: Pick<PortalRenderer, 'material'>
    sight: ReturnType<typeof auraSightOf>
  },
) {
  const { glow, glass, cardFace } = materials
  /**
   * One apparition, built out of primitives.
   *
   * Deliberately crude: the ship is flat colour and hard edges, and a
   * modelled owl would be the only thing aboard that was not. What each of
   * these has to do is be recognisable across a promenade at a glance —
   * a bird, a card, a sigil, a star, a person, a door.
   */
  function buildApparition(seen: Apparition): Shown {
    const root = new THREE.Group()
    const skin = glow(seen.colour, 0.92)
    let turns: import('three').Object3D | null = null
    let pane: import('three').Mesh | null = null
    let humanLod: Shown['humanLod']
    let humanAnimate: Shown['humanAnimate']

    const assembleBody = () => {
      const basic = buildBasicApparition(seen, {
        THREE,
        glow,
        ...(glass ? { glass } : {}),
        root,
        skin,
        observerSight: state.sight,
      })
      if (basic) {
        turns = basic.turns
        humanLod = basic.humanLod
        if (state.visitor && humanLod) lightPassengers(humanLod.near)
        humanAnimate = basic.humanAnimate
      }
      turns = buildObjectApparition(seen, { THREE, glow, root, skin, cardFace }) ?? turns
      const context = { THREE, glow, root, skin }
      for (const build of layers) turns = build(seen, context) ?? turns
    }
    assembleBody()
    root.userData.carried = seen.carried ?? false
    root.userData.variant = seen.variant
    root.userData.heading = seen.heading
    root.userData.posedGuardian = seen.id.startsWith('cast-beast:')

    const assembleProps = () => {
      if (seen.kind === 'cargo') {
        const crate = new THREE.Mesh(
          new THREE.BoxGeometry(seen.size, seen.size, seen.size),
          glow(seen.colour, 0.7),
        )
        root.add(crate)
        const bands = new THREE.Mesh(
          new THREE.TorusGeometry(seen.size * 0.85, seen.size * 0.06, 4, 12),
          glow(seen.colour, 1),
        )
        bands.rotation.x = Math.PI / 2
        root.add(bands)
        turns = root
      }

      turns = buildAntennaApparition(seen, { THREE, glow, root, skin }) ?? turns

      if (seen.kind === 'portal') {
        pane =
          buildWormPortal(
            seen,
            { THREE, glow, root, skin },
            seen.pair ? state.portals.material(seen.id) : undefined,
          ) ?? null
        turns = root
      }
    }
    assembleProps()
    if (!humanLod && !['chain', 'snake', 'vow-heart', 'dealer', 'book', 'coin'].includes(seen.kind))
      batchNenModel(root)
    const styleCreature = () => {
      const groundSpace = state.ship.spaces.get(seen.spaceId)
      const groundPlan = groundSpace ? state.ship.plans.get(groundSpace.tierId) : null
      const groundOffset =
        groundSpace && groundPlan ? floorOf(groundSpace, groundPlan.tier) - seen.y : 0
      const carriedCreature =
        seen.carried ||
        (!seen.id.startsWith('cast-beast:') &&
          ['hoover', 'tyson-guardian', 'wog'].includes(seen.kind))
      styleNenCreature(THREE, root, {
        kind: seen.kind,
        size: seen.size,
        groundOffset,
        shadow: !carriedCreature,
      })
    }
    styleCreature()
    return {
      key: '',
      kind: seen.kind,
      root,
      turns,
      y: seen.y,
      at: seen.at,
      stage: seen.stage,
      spread: seen.spread ?? 0,
      size: seen.size,
      tierId: seen.tierId,
      pair: seen.pair,
      pick: seen.pick ?? false,
      pane,
      humanLod,
      humanAnimate,
      humanLocomotion: humanAnimate ? humanCarry.createLocomotion() : undefined,
    }
  }
  return buildApparition
}
