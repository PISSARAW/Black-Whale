import { BanquetDetailBuilder } from './banquetDetailBuilder'
import { doorBox, type DoorDressContext, type DoorPlacement } from './doorDetailSurface'
import type { LeafBuildOptions } from './doorTierBuilders'
import { PRISON } from './prisonFixture'
import type { TierPlan } from './blueprint'
import { structureFootprint } from './geometry'

// The blueprint doorway spans the entire grille. Only the gap between its
// two fixed runs moves. Project their inner edges onto the opening axis.
export function prisonGatePlacement(plan: TierPlan, p: DoorPlacement): DoorPlacement {
  const [tx, tz] = p.tangent
  const edges = plan.structures
    .filter((s) => s.kind === 'bars')
    .flatMap((s) =>
      structureFootprint(s).map(([x, z]) => (x - p.center[0]) * tx + (z - p.center[1]) * tz),
    )
  const left = Math.max(-p.width / 2, ...edges.filter((x) => x < 0))
  const right = Math.min(p.width / 2, ...edges.filter((x) => x > 0))
  const shift = (left + right) / 2
  return { ...p, center: [p.center[0] + tx * shift, p.center[1] + tz * shift], width: right - left }
}

export function gateCasing({ into, placement }: DoorDressContext) {
  doorBox({
    into,
    placement,
    size: [placement.width, 0.075, 0.09],
    offset: [0, placement.height - 0.038, 0],
    colour: PRISON.steel,
  })
}

export function gateLeaves({ THREE, placement: p }: Omit<LeafBuildOptions, 'tier'>) {
  const frame = new BanquetDetailBuilder(THREE)
  const w = p.width - 0.024,
    h = p.height - 0.12
  for (let i = 0; i <= 6; i++) {
    const thick = i === 0 || i === 6 ? 0.05 : 0.029
    frame.box([thick, h, 0.045], {
      at: [0.025 + ((w - 0.05) * i) / 6, h / 2, 0],
      colour: PRISON.steel,
    })
  }
  for (const y of [0.05, 0.92, h - 0.05]) {
    frame.box([w, 0.07, 0.065], { at: [w / 2, y, 0], colour: PRISON.dark })
  }
  frame.box([0.14, 0.18, 0.087], { at: [w - 0.08, 0.98, 0], colour: PRISON.steel })
  const hingeGroup = frame.finish('beyond-barred-gate')
  const offset = -0.5 * w
  hingeGroup.position.set(
    p.center[0] + p.tangent[0] * offset,
    p.floor + 0.025,
    p.center[1] + p.tangent[1] * offset,
  )
  hingeGroup.rotation.y = -p.angle
  return [{ hingeGroup, baseRotationY: -p.angle, maxSwing: (p.openSign * Math.PI) / 2 }]
}
