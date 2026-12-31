import * as T from 'three'
import { theShip } from '$lib/tour/blueprint'
import { createVisitHatsuModel } from '@black-whale/clash/visitHatsuModel'
import { box, flat, receiveLight, stage, type CameraMark } from '../stage'
import { burials } from '../shipShots'
import {
  amber,
  cast,
  dream,
  ease,
  framed,
  gold,
  light,
  metal,
  mix,
  motes,
  oval,
  ring,
  room,
} from './sets'

function curtains(scene: T.Scene) {
  const cloth = metal(0x5b3b58, 0.02)
  for (const sign of [-1, 1]) {
    const shape = new T.PlaneGeometry(1.13, 2.8, 24, 16)
    const p = shape.getAttribute('position')
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i)
      const y = p.getY(i)
      p.setXYZ(i, x + sign * 0.32 * (1 - y / 1.4), y, 0.085 * Math.sin(x * 43))
    }
    shape.computeVertexNormals()
    const drop = new T.Mesh(shape, cloth)
    drop.position.set(sign * 0.99, 1.78, -0.81)
    scene.add(drop)
  }
}

function restingPose() {
  return new T.Quaternion().setFromRotationMatrix(
    new T.Matrix4().makeBasis(
      new T.Vector3(0, 0, -1),
      new T.Vector3(-1, 0, 0),
      new T.Vector3(0, 1, 0),
    ),
  )
}

function astralLayer(scene: T.Scene) {
  const layer = new T.Scene()
  for (const item of scene.children) {
    if (item instanceof T.Light) {
      const lamp = item.clone()
      lamp.color.lerp(new T.Color(0xbfdef0), 0.65)
      layer.add(lamp)
    }
  }
  layer.add(new T.HemisphereLight(0xb7e6ff, 0x3e596b, 1.55))
  return layer
}

export function momoze() {
  const { scene, key } = dream(0xf1c6a9, 0x211522)
  key.intensity = 1.2
  room(scene, { floor: 0x392937, wall: 0x3c2b43 })
  curtains(scene)
  scene.add(
    box([2.62, 0.28, 1.63], [-0.17, 0.65, -0.29], 0x513348),
    box([2.48, 0.085, 1.56], [-0.17, 0.832, -0.29], 0x816581),
    oval([-0.67, 0.88, -0.25], [0.52, 0.11, 0.39], metal(0x9b7a97, 0.04)),
  )
  const holder = new T.Mesh(new T.CylinderGeometry(0.098, 0.118, 0.14, 24), metal(gold, 0.6))
  holder.position.set(0.84, 0.9, 0.36)
  holder.rotation.z = 1.27
  scene.add(holder)
  const seatSeal = ring(0.1, [0.82, 0.856, 0.3], { floor: true, thickness: 0.013, color: 0xcb9263 })
  const sealLine = box([0.11, 0.006, 0.009], [0.82, 0.859, 0.3], 0xcb9263)
  scene.add(seatSeal, sealLine)
  const wick = oval([0.845, 0.95, 0.36], [0.013, 0.028, 0.012], flat(amber))
  scene.add(wick)
  const body = cast(scene, 'prince-momoze', { at: [0.67, 0.965, -0.28] })
  const astral = astralLayer(scene)
  const soul = cast(astral, 'prince-momoze', { at: [0.67, 0.965, -0.28] })
  const rest = restingPose()
  body.play(0)
  body.root.quaternion.copy(rest)
  body.face(0, { eye: 0.02, jaw: 0.02, mouthPress: 0.08 })
  let opacity = 0
  const aura = light(scene, [0.13, 1.3, -0.08], 0xa5d5ed)
  const candle = light(scene, [0.84, 1.16, 0.45], amber)
  candle.intensity = 3.0
  const dust = motes(scene, 0xa5c7e2)
  const poised = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), 0.38)
  const face = body.rig.head.getWorldPosition(new T.Vector3())
  const shot = framed(
    scene,
    {
      marks: [
        [-0.7, 2.19, 2.74],
        [-0.7, 2.19, 2.74],
      ],
      aims: [
        [face.x + 0.24, 1.57, -0.21],
        [face.x + 0.24, 1.57, -0.21],
      ],
      lens: 38,
    },
    (t) => {
      const depart = ease(t, 0.63, 1.41)
      const rise = ease(t, 0.83, 3.32)
      const gesture = ease(t, 1.13, 1.92)
      const vanish = ease(t, 3.67, 3.96)
      soul.play(t * 0.44, 'idle', (rig) => {
        rig.torso.rotation.z += 0.06 * depart * Math.sin(t * 2.8)
        rig.head.rotation.y += 0.18 * ease(t, 1.22, 2.52)
        rig.arms[0].rotation.z -= 0.34 * gesture
        rig.arms[1].rotation.z += 0.24 * ease(t, 1.35, 2.15)
      })
      soul.root.position
        .copy(body.root.position)
        .add(new T.Vector3(-0.28 * rise, 0.78 * rise, 0.019 * depart))
      soul.root.quaternion.copy(rest).slerp(poised, ease(t, 1.32, 3.41) * 0.39)
      soul.face(t, { eye: 0.1 + 0.51 * depart, brow: 0.11, mouthPress: 0.09 })
      opacity = (0.57 + 0.021 * Math.sin(t * 21)) * depart * (1 - 0.9 * vanish)
      soul.root.visible = depart > 0.001
      soul.rig.head.getWorldPosition(aura.position)
      aura.position.z += 0.41
      aura.intensity = 0.55 * ease(t, 0.04, 0.12) + 3.8 * depart * (1 - 0.71 * vanish)
      candle.intensity = 3.0 * (1 - 0.78 * ease(t, 0.78, 1.27))
      wick.scale.y = 0.027 * (1 - 0.94 * ease(t, 0.78, 1.27))
      dust(t * 0.61)
    },
  )
  return { ...shot, overlay: { scene: astral, opacity: () => opacity } }
}

const rotunda = 'tier-1-princes-burial-chamber-rotunda'

function orbitCoffins(progress: number, coffin: T.Vector3): CameraMark {
  const approach = ease(progress, 0.54, 0.67)
  const spin = ease(progress, 0.085, 0.54)
  const angle = Math.atan2(coffin.z, coffin.x) + Math.PI * 2 * spin
  const radius = 4.2 * ease(progress, 0.09, 0.43)
  const slope = ease(progress, 0.075, 0.52)
  const at = new T.Vector3(Math.cos(angle) * radius, mix(30, 5.25, slope), Math.sin(angle) * radius)
  const inward = coffin.clone().setY(0).normalize()
  const lateral = new T.Vector3(-inward.z, 0, inward.x)
  const end = coffin.clone().addScaledVector(inward, -2.83).addScaledVector(lateral, -0.86)
  end.y = 1.9
  at.lerp(end, approach)
  const reveal = ease(progress, 0.44, 0.66)
  const aim = new T.Vector3(0, 0.14, 0).lerp(coffin.clone().setY(1.21), reveal)
  const up = new T.Vector3(0, slope, -(1 - slope)).normalize()
  return { at, aim, up }
}

export function coffinCircle() {
  const previous = burials()
  const casket = theShip().structures.find(({ id }) => id === rotunda + '-coffin-12')!
  const at = new T.Vector3(casket.at[0] - 52, 0.81, casket.at[1] - 25.48)
  const inward = at.clone().setY(0).normalize().negate()
  const guardian = createVisitHatsuModel(T, { model: 'momoze-guardian', anchor: 'floor' })
  guardian.fit({ height: 1.04, width: 1.08 })
  receiveLight(guardian.root)
  guardian.root.position.copy(at).addScaledVector(inward, -0.24)
  const facing = Math.atan2(inward.x, inward.z) - 0.23
  guardian.root.rotation.y = facing
  previous.scene.add(guardian.root)
  const vigil = light(
    previous.scene,
    [at.x + inward.x * 0.67, 2.13, at.z + inward.z * 0.67],
    0xb6cfe5,
  )
  const halo = ring(0.47, [at.x, 0.84, at.z], { color: 0xcda5ef, floor: true, thickness: 0.008 })
  const vacant = ring(0.65, [at.x, 0.018, at.z], { color: 0x8e3542, floor: true, thickness: 0.018 })
  const severed = box([0.26, 0.012, 0.039], [at.x, 0.023, at.z], 0x8e3542)
  previous.scene.add(halo, vacant, severed)
  const isolated = new T.SpotLight(0xdac6ae, 11, 17, 0.19, 0.72)
  isolated.position.copy(at).add(new T.Vector3(-0.34, 3.3, 0.51))
  isolated.target.position.copy(at)
  previous.scene.add(isolated, isolated.target)
  const ambient = previous.scene.children.filter(
    (node): node is T.Light => node instanceof T.Light && node !== isolated && node !== vigil,
  )
  const levels = ambient.map((node) => node.intensity)
  return stage(
    previous.scene,
    {
      camera: [0, 30, 0],
      target: [0, 0, 0],
      up: [0, 0, -1],
      lens: 38,
      track: (p) => orbitCoffins(p, at),
    },
    (t) => {
      previous.update(t)
      const arrive = ease(t, 1.62, 2.29)
      guardian.root.visible = t > 1.66
      guardian.root.position.y = at.y + 0.24 * arrive + 0.025 * Math.sin(t * 5)
      guardian.root.rotation.y = facing - 0.24 * (1 - arrive) + 0.027 * Math.sin(t * 4.8)
      const close = ease(t, 3.24, 3.77)
      for (const [i, lamp] of ambient.entries()) lamp.intensity = levels[i] * (1 - 0.82 * close)
      isolated.intensity = 3.7 + 11 * close
      vigil.intensity = (0.9 + 5.5 * arrive) * (1 - 0.37 * close)
      vacant.scale.setScalar(1 - 0.37 * ease(t, 0.24, 1.28))
      severed.visible = t < 2.26
      halo.visible = t > 1.96
      halo.scale.setScalar(0.36 + 0.77 * ease(t, 1.98, 2.96))
    },
  )
}
