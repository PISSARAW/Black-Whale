import type { PrincelyWallContext } from './princelyWallPanels'
import { wallPoint, type BanquetWallRun } from './banquetWallLayout'
import { ceilingOf, floorOf } from './blueprint'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'

interface Bay {
  along: number
  width: number
  floor: number
}

// Reconstructed inlay. Keep the relief in the frame, not in hundreds of tubes.
const leaf: Vec2[] = [
  [0, -0.08],
  [0.09, -0.025],
  [0.16, -0.02],
  [0.26, 0.07],
  [0.25, -0.015],
  [0.18, -0.065],
  [0.09, -0.055],
]
const bud: Vec2[] = [
  [0, -0.065],
  [-0.055, 0.015],
  [0, 0.105],
  [0.055, 0.015],
]

function inlay({ into }: PrincelyWallContext, run: BanquetWallRun, bay: Bay) {
  const { along, width, floor } = bay
  const rotation = [-Math.PI / 2, run.angle, 0] as const
  const leaves = [-1, 1].map((side) => leaf.map(([x, y]): Vec2 => [side * x * width * 1.4, y]))
  for (let row = 0; row < 7; row++) {
    const y = floor + 1.39 + row * 0.265
    const at = wallPoint(run, { along, y, inset: 0.057 })
    for (const shape of leaves) into.polygon(shape, { at, rotation, colour: 0xada277 }, 'down')
    into.polygon(
      bud,
      { at: wallPoint(run, { along, y, inset: 0.06 }), rotation, colour: 0xead7a3 },
      'down',
    )
  }
}

function panel(context: PrincelyWallContext, run: BanquetWallRun, bay: Bay) {
  const { into } = context
  const { width, along, floor } = bay
  const rotation = [0, run.angle, 0] as const
  const face = (w: number, h: number, style: { inset: number; colour: number }) =>
    into.box([w, h, 0.018], {
      at: wallPoint(run, { along, y: floor + 2.18, inset: style.inset }),
      rotation,
      colour: style.colour,
    })
  face(width + 0.17, 2.13, { inset: 0.014, colour: 0x73624b })
  face(width + 0.11, 2.07, { inset: 0.026, colour: 0xe6d6af })
  face(width, 1.96, { inset: 0.039, colour: 0x34433e })
  for (const side of [-1, 1]) {
    into.box([0.045, 2.11, 0.06], {
      at: wallPoint(run, {
        along: along + side * (width / 2 + 0.065),
        y: floor + 2.18,
        inset: 0.055,
      }),
      rotation,
      colour: 0xe2d2b4,
    })
    into.box([width + 0.18, 0.045, 0.076], {
      at: wallPoint(run, { along, y: floor + side * 1.04 + 2.18, inset: 0.055 }),
      rotation,
      colour: 0xe2d2b4,
    })
  }
  inlay(context, run, bay)
}

/** Chs. 360, 367, 371. Equal bays stop at each opening. Trim depths are inferred. */
export function dressWobleRun(context: PrincelyWallContext, run: BanquetWallRun) {
  const { into, space, plan } = context
  const floor = floorOf(space, plan.tier)
  const top = ceilingOf(space, plan.tier)
  const rotation = [0, run.angle, 0] as const
  const count = Math.max(1, Math.floor(run.length / 1.05))
  const pitch = run.length / count
  for (const [y, h, d, colour] of [
    [0.085, 0.16, 0.095, 0x655441],
    [0.19, 0.045, 0.11, 0xc9b796],
    [1.015, 0.09, 0.085, 0x867359],
    [1.08, 0.05, 0.125, 0xe0cfaa],
    [3.29, 0.065, 0.105, 0xab946b],
    [3.355, 0.06, 0.14, 0xe6d5b5],
    [top - 0.17, 0.075, 0.095, 0x937c55],
    [top - 0.095, 0.075, 0.145, 0xe6d7b7],
    [top - 0.035, 0.045, 0.19, 0xbfa47a],
  ])
    into.box([run.length, h, d], {
      at: wallPoint(run, { along: run.length / 2, y: floor + y, inset: d / 2 }),
      rotation,
      colour,
    })
  for (let i = 0; i < count; i++) {
    const along = (i + 0.5) * pitch
    const width = Math.min(0.77, pitch - 0.29)
    panel(context, run, { along, width, floor })
    for (let j = -3; j <= 3; j++)
      into.box([0.022, 0.76, 0.045], {
        at: wallPoint(run, { along: along + (j * pitch) / 7, y: floor + 0.59, inset: 0.04 }),
        rotation,
        colour: 0x917e61,
      })
    into.box([width + 0.15, 0.34, 0.05], {
      at: wallPoint(run, { along, y: floor + 3.6, inset: 0.04 }),
      rotation,
      colour: 0xd3cbb8,
    })
    for (const offset of [-0.2, 0.2])
      into.ring(
        { radius: 0.09, tube: 0.012 },
        {
          at: wallPoint(run, { along: along + offset, y: floor + 3.6, inset: 0.075 }),
          rotation,
          colour: 0x907644,
        },
      )
  }
}
