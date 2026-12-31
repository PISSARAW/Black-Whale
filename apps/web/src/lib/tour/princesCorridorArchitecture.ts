import { corridorWallRuns, wallPoint } from './corridorWallLayout'
import { dressTier1CorridorWall } from './corridorWallTier1'
import type { TierPlan } from './blueprint'
import { BanquetDetailBuilder } from './banquetDetailBuilder'
import type { Space } from '@black-whale/scene-kit/tour/types'

const GOLD = 0xd4af37
const DARK_STONE = 0x3d352c
const DUCT_METAL = 0x5a6268
const CARPET_RED = 0x7a1818
const LUMEN_WARM = 0xfef5e0

interface CorridorContext {
  into: BanquetDetailBuilder
  plan: TierPlan
  space: Space
  floor: number
  ceilingHeight: number
}

interface CorridorBounds {
  minX: number
  maxX: number
  minY: number
  maxY: number
  midX: number
  midY: number
  isLongitudinal: boolean
}

function resolveBounds(space: Space): CorridorBounds {
  const xs = space.footprint.map(([x]) => x)
  const ys = space.footprint.map(([, y]) => y)
  const minX = Math.min(...xs),
    maxX = Math.max(...xs)
  const minY = Math.min(...ys),
    maxY = Math.max(...ys)
  const lenX = maxX - minX
  const lenY = maxY - minY
  return {
    minX,
    maxX,
    minY,
    maxY,
    midX: (minX + maxX) / 2,
    midY: (minY + maxY) / 2,
    isLongitudinal: lenX >= lenY,
  }
}

function corridorCarpet(into: BanquetDetailBuilder, floor: number, b: CorridorBounds): void {
  const widthX = b.maxX - b.minX
  const widthY = b.maxY - b.minY

  if (b.isLongitudinal) {
    const carpetWidth = Math.min(widthY * 0.7, 2.0)
    into.box([widthX, 0.015, carpetWidth], {
      at: [b.midX, floor + 0.008, b.midY],
      colour: CARPET_RED,
    })
    for (const dy of [-carpetWidth / 2, carpetWidth / 2]) {
      into.box([widthX, 0.018, 0.04], {
        at: [b.midX, floor + 0.01, b.midY + dy],
        colour: GOLD,
      })
    }
  } else {
    const carpetWidth = Math.min(widthX * 0.7, 2.0)
    into.box([carpetWidth, 0.015, widthY], {
      at: [b.midX, floor + 0.008, b.midY],
      colour: CARPET_RED,
    })
    for (const dx of [-carpetWidth / 2, carpetWidth / 2]) {
      into.box([0.04, 0.018, widthY], {
        at: [b.midX + dx, floor + 0.01, b.midY],
        colour: GOLD,
      })
    }
  }
}

function ceilingAndDucts(into: BanquetDetailBuilder, topY: number, b: CorridorBounds): void {
  const widthX = b.maxX - b.minX
  const widthY = b.maxY - b.minY

  // Overhead service ducts (Chapter 367–369 ventilation and service crawlways)
  if (b.isLongitudinal) {
    into.box([widthX, 0.18, 0.36], {
      at: [b.midX, topY - 0.22, b.midY - widthY * 0.32],
      colour: DUCT_METAL,
    })
    // Transverse ceiling beams
    const step = 6.0
    for (let x = b.minX + 3.0; x < b.maxX; x += step) {
      into.box([0.22, 0.14, widthY], {
        at: [x, topY - 0.07, b.midY],
        colour: DARK_STONE,
      })
      // Downlight sconce
      into.cylinder(
        { radius: 0.12, height: 0.04 },
        { at: [x, topY - 0.155, b.midY], colour: LUMEN_WARM, glow: true },
      )
    }
  } else {
    into.box([0.36, 0.18, widthY], {
      at: [b.midX - widthX * 0.32, topY - 0.22, b.midY],
      colour: DUCT_METAL,
    })
    const step = 6.0
    for (let y = b.minY + 3.0; y < b.maxY; y += step) {
      into.box([widthX, 0.14, 0.22], {
        at: [b.midX, topY - 0.07, y],
        colour: DARK_STONE,
      })
      into.cylinder(
        { radius: 0.12, height: 0.04 },
        { at: [b.midX, topY - 0.155, y], colour: LUMEN_WARM, glow: true },
      )
    }
  }
}

export function dressCorridorArchitecture(context: CorridorContext): void {
  const { into, space, floor, ceilingHeight } = context
  const bounds = resolveBounds(space)
  corridorCarpet(into, floor, bounds)
  ceilingAndDucts(into, floor + ceilingHeight, bounds)
  // Stop the trim at real jambs. A continuous bounding-box strip crossed open doors.
  for (const run of corridorWallRuns(context.plan, space)) {
    // A lining on the solid upper wall receives the pool from the same bay's sconce.
    const height = ceilingHeight - 1.12
    if (height > 0)
      into.plane([run.length, height], {
        at: wallPoint(run, { along: run.length / 2, y: floor + 1.04 + height / 2, inset: 0.007 }),
        rotation: [0, run.angle, 0],
        colour: 0x695a50,
      })
    dressTier1CorridorWall({ into, run }, { floor, ceiling: floor + ceilingHeight })
  }
}
