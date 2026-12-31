import { offset } from '@black-whale/island-kit/placeLayout'
import { type UrbanLot, urbanFloorRise } from './urbanFootprints'
import { type UrbanWard } from './urbanPlans'
type Candidate = {
  ward: UrbanWard
  column: number
  row: number
  division: number
  side: number
}

function makeLot({ ward, column, row, division, side }: Candidate): UrbanLot {
  const seed = +ward.town * 17 + column * 23 + row * 31 + division * 41 + side * 37
  const { width, depth, plan, streetHalfWidth } = ward
  const bay = (width - 2 * streetHalfWidth - 0.75) / 2
  const x = column * width + streetHalfWidth + 0.32 + (division + 0.5) * bay
  const d = (depth - 2 * streetHalfWidth - 1.12) / 2
  const z = (row + side) * depth + (side ? -1 : 1) * (streetHalfWidth + 0.29 + d / 2)
  const floors = 2 + (seed % 5 > 1 ? 1 : 0) + Number(seed % 11 === 0)
  return {
    ward,
    center: offset(ward.point, x, z),
    width: bay - 0.25,
    depth: d,
    floors,
    height: floors * urbanFloorRise + 0.12,
    name: 'Immeuble',
    entry: `urban-${ward.id}-lot-${column + 1}${row + 1}${division}${side}`,
    facing: side ? 1 : -1,
    color: plan.walls[seed % plan.walls.length],
    roof: plan.roofs[seed % plan.roofs.length],
  }
}

export function candidates(ward: UrbanWard) {
  return [-1, 0].flatMap((column) =>
    [-1, 0].flatMap((row) =>
      [0, 1].flatMap((side) =>
        [0, 1].map((division) => makeLot({ ward, column, row, side, division })),
      ),
    ),
  )
}
