import * as THREE from 'three'
import { settleOn } from '../../succession-opening/onirique/contact'
import type { CastModel } from '../../../src/lib/scenery/meteor-city/cast/castModel'
import { placeKuroroFoot } from './kuroroFootPlacement'
import { accent } from './openingInvitationMotion'

const { clamp, lerp, smoothstep } = THREE.MathUtils
const launch = 15.7
const land = 16.02
const lift = 0.118

export function salassaHop(t: number) {
  const phase = clamp((t - launch) / (land - launch), 0, 1)
  const height = 4 * lift * phase * (1 - phase)
  const anticipation = accent(t, [15.3, 15.54, 15.58, launch])
  const absorb = accent(t, [land, 16.14, 16.16, 16.52])
  const reach = accent(t, [15.56, 15.74, 15.89, 16.14])
  return { phase, height, anticipation, absorb, reach }
}

export function landSalassa(cast: CastModel, t: number, hop: ReturnType<typeof salassaHop>) {
  const { model } = cast
  const { phase, height, anticipation, absorb } = hop
  const landingX = 1.59
  const landingZ = -2.86
  model.root.position.set(lerp(1.63, landingX, phase), 0, lerp(-2.95, landingZ, phase))
  settleOn(model.root, model.joints.feet)
  const toes = accent(t, [15.6, launch, launch, 15.76])
  model.root.position.y += height + 0.014 * toes - 0.093 * anticipation - 0.071 * absorb
  for (const side of [0, 1]) {
    const heel = side ? 1 : -1
    const yaw = -0.55
    const point = new THREE.Vector3(0.088 * heel, 0.048, 0.019 * heel).applyAxisAngle(
      THREE.Object3D.DEFAULT_UP,
      yaw,
    )
    point.x += model.root.position.x
    point.z += model.root.position.z
    point.y += height + toes * 0.022 + 0.016 * Math.sin(Math.PI * phase) * side
    const pitch =
      0.29 * toes - 0.07 * smoothstep(phase, 0.56, 0.96) * (1 - smoothstep(t, land, land + 0.12))
    placeKuroroFoot(cast, { point, yaw, pitch }, side)
  }
}
