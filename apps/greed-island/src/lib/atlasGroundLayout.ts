import { offset } from '@black-whale/island-kit/placeLayout'
import { worldSites } from '@black-whale/island-kit/worldPassages'

type GroundPatch = {
  entry: string
  shift: [number, number]
  size: [number, number, number]
  solid?: boolean
}

export const atlasGroundPatches = [
  { entry: '11', shift: [-3.6, -1.6], size: [11, 3.7, 9.6] },
  { entry: '14', shift: [-4.6, -0.5], size: [11, 6.8, 12] },
  { entry: '15', shift: [8.25, 3.7], size: [8.6, 4.1, 8.4] },
  { entry: '16', shift: [-10, 4.5], size: [12, 5.6, 10], solid: true },
  { entry: '33', shift: [-8.7, 0.75], size: [15.1, 2.8, 7.9] },
  { entry: '38', shift: [8.25, 4.2], size: [9.25, 4.1, 5.2] },
  { entry: '47', shift: [0.4, -1.1], size: [12.4, 4.75, 9.2] },
  { entry: '69', shift: [-1.4, -2.25], size: [10.2, 4.65, 5.2] },
  { entry: '71', shift: [-1.2, -2.65], size: [8.2, 3.8, 5.1] },
  { entry: '79', shift: [0, -1.2], size: [12.4, 5.2, 9.2] },
  { entry: '86', shift: [4.5, 1.4], size: [7.6, 3.85, 7.6], solid: true },
] satisfies GroundPatch[]

export function atlasPatchPoint(patch: GroundPatch) {
  return offset(worldSites.get(patch.entry)!, ...patch.shift)
}

export const aiaiGateScale = 0.72
export const aiaiGateCenter = offset(worldSites.get('23')!, 0, -3.65 * aiaiGateScale)
