import type * as Three from 'three'
import { BanquetDetailBuilder } from './banquetDetailBuilder'
import { floorOf, type TierPlan } from './blueprint'
import type { Structure } from '@black-whale/scene-kit/tour/types'

export const OBSERVATION_DECK = 'tier-3-observation-deck'

const containerPaint = [0x667881, 0x827b77, 0x78898a, 0x6d777b, 0x9b9586]

function distantContainers(into: BanquetDetailBuilder, pane: Structure, floor: number) {
  const [glass, centre] = pane.at
  const horizon = floor + pane.base
  const width = pane.size[1]
  for (let row = 0; row < 3; row++) {
    const stride = 2.1 - row * 0.28
    const viewDepth = glass + pane.size[0] / 2 + 0.006 + row * 0.04
    const units = Math.floor(width / stride)
    for (let index = 0; index < units; index++) {
      const z = centre + (index - (units - 1) / 2) * stride
      const variation = ((index * 13 + row * 7) % 11) / 11
      const height = 0.26 + (1 - variation) * (0.6 - row * 0.12)
      const ground = horizon + 0.51 - row * 0.16
      into.box([0.022, height, stride - 0.12], {
        at: [viewDepth, ground + height / 2, z],
        colour: containerPaint[(index + row) % containerPaint.length],
        glow: true,
      })
      into.box([0.022, 0.034, stride - 0.09], {
        at: [viewDepth + 0.018, ground + height - 0.025, z],
        colour: 0xa6ac9f,
        glow: true,
      })
      for (const corner of [-1, 1]) {
        into.box([0.02, height - 0.03, 0.035], {
          at: [viewDepth + 0.021, ground + height / 2, z + corner * (stride / 2 - 0.12)],
          colour: 0x66747a,
          glow: true,
        })
      }
    }
  }
}

function deckFurniture(into: BanquetDetailBuilder, item: Structure, floor: number) {
  const [x, z] = item.at
  const [width, depth] = item.size
  const top = floor + item.base + item.height
  if (item.kind === 'counter') {
    into.box([width + 0.09, 0.1, depth + 0.12], { at: [x, top + 0.018, z], colour: 0x9caaae })
    for (const side of [-1, 1]) {
      into.box([0.045, 0.75, depth - 0.19], {
        at: [x + (side * width) / 2, top - 0.48, z],
        colour: 0x536773,
      })
    }
  }
  if (item.kind === 'seat') {
    into.box([width - 0.09, 0.15, depth - 0.1], { at: [x, top + 0.07, z], colour: 0x84979b })
    into.box([0.38, 0.15, depth - 0.14], {
      at: [x - width / 2 + 0.27, top + 0.19, z],
      rotation: [0, 0, -0.15],
      colour: 0xabb6b5,
    })
  }
}

export function buildObservationDeckDetails(options: {
  THREE: typeof Three
  plan: TierPlan
  spaceId: string
  reveal: boolean
}): Three.Group | null {
  const { THREE, plan, spaceId, reveal } = options
  if (reveal || spaceId !== OBSERVATION_DECK) return null
  const space = plan.spaces.find(({ id }) => id === spaceId)
  const pane = plan.structures.find(
    ({ spaceId: owner, kind }) => owner === spaceId && kind === 'window',
  )
  if (!space || !pane) return null
  const into = new BanquetDetailBuilder(THREE)
  const floor = floorOf(space, plan.tier)
  distantContainers(into, pane, floor)
  for (const item of plan.structures.filter(({ spaceId: owner }) => owner === spaceId)) {
    deckFurniture(into, item, floor)
  }
  return into.finish('observation-container-city')
}
