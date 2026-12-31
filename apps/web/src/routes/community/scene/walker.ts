import * as T from 'three'
import { buildHumanFigure, type HumanLook } from '@black-whale/scene-kit/tour/humanFigure'
import { humanProfile } from '@black-whale/scene-kit/tour/humanProfiles'
import { disposeExpressionEffects } from '@black-whale/scene-kit/tour/expressions/faceEffects'
import { setHumanExtremityLod } from '$lib/tour/humanExtremityLod'
import { WALK_STRIDE_METRES, WALK_STRIDE_SECONDS } from '@black-whale/scene-kit/tour/humanWalk'
import { release } from '$lib/war/movements/scene/geometry'

function uniform(figure: T.Object3D) {
  const cloth = new T.MeshStandardMaterial({ color: 0x14283b, roughness: 0.7 })
  const gold = new T.MeshStandardMaterial({ color: 0xe9b86c, metalness: 0.3 })
  const crown = new T.Mesh(new T.CylinderGeometry(0.163, 0.127, 0.072, 32), cloth)
  crown.position.set(0, 1.825, -0.014)
  const band = new T.Mesh(new T.CylinderGeometry(0.132, 0.129, 0.026, 32), gold)
  band.position.y = 1.778
  const visor = new T.Mesh(new T.CylinderGeometry(0.151, 0.15, 0.016, 32), cloth)
  visor.scale.z = 0.92
  visor.position.set(0, 1.759, 0.044)
  const back = new T.Mesh(new T.SphereGeometry(0.129, 16, 12), cloth)
  back.position.set(0, 1.724, -0.037)
  back.scale.set(0.87, 0.86, 0.92)
  figure.add(crown, band, visor, back)
  const patch = new T.Mesh(new T.TorusGeometry(0.065, 0.007, 6, 24), gold)
  patch.position.set(0, 1.221, -0.152)
  const needle = new T.Mesh(new T.OctahedronGeometry(0.048), gold)
  needle.position.copy(patch.position)
  needle.scale.set(0.38, 1.13, 0.3)
  needle.rotation.z = -0.42
  figure.add(patch, needle)
}

export function traveller(number: number) {
  const id = 'community-traveller-' + number
  const seen: HumanLook = {
    id,
    kind: 'avatar',
    at: [0, 0],
    spaceId: 'community',
    tierId: 'community',
    y: 0,
    stage: 0,
    size: 0.42,
    colour: 0xffffff,
    hidden: false,
    human: { identity: id, role: 'hunter', pose: 'idle', aura: 'none' },
  }
  const palette = [0x287a82, 0x964852, 0x426994, 0xa57537, 0x344c61]
  const profile = humanProfile(seen)
  profile.jacket = palette[number % palette.length]
  profile.trousers = 0x202c40
  profile.accent = 0xf5c275
  profile.clothing = number === 0 ? 'uniform' : 'suit'
  if (number === 0) {
    profile.hairStyle = 'short'
    profile.hair = 0x282133
  }
  const glow = (color: number, opacity: number) =>
    new T.MeshBasicMaterial({ color, opacity, transparent: opacity < 1 })
  const model = buildHumanFigure({ THREE: T, seen, glow, profile })
  const { root } = model
  setHumanExtremityLod(root, number === 0 ? 5 : 21)
  model.animate(number, 'idle')
  const stride = WALK_STRIDE_SECONDS / (WALK_STRIDE_METRES * model.turns.scale.y)
  if (number === 0) {
    uniform(model.turns)
    const ring = new T.Mesh(
      new T.RingGeometry(0.5, 0.519, 70),
      new T.MeshBasicMaterial({ color: 0xffe6a5 }),
    )
    ring.rotation.x = -Math.PI * 0.5
    ring.position.y = 0.024
    root.add(ring)
  }
  return {
    root,
    pose: (time: number, distance: number, walk: boolean) =>
      model.animate(time, walk ? 'walk' : 'idle', { strideClock: distance * stride }),
    dispose: () => {
      disposeExpressionEffects(root)
      release(root)
    },
  }
}
