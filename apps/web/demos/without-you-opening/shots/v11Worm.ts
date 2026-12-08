import * as THREE from 'three'
import { ease, face } from '../cast'
import { frame, v } from '../escapeCamera'
import { arc } from '../passage'
import { DOOR_X, DOOR_Z, bedroomPhone, magicalDoor, wormTunnel } from '../wormSet'
import { wormMotion } from '../wormMotion'
import { skinExposure } from '../twoHorizonsLight'
import { bedroomAtNight, fugetsuNight } from './secondWaveWormSet'

export const duration = 25
const phases = [
  [0, 0.05],
  [1.86, 2.2],
  [4.62, 5.75],
  [5.86, 7.13],
  [7.85, 11.74],
  [9.97, 13.65],
  [11.64, 15.05],
  [13.51, 16.92],
  [15.73, 17.85],
  [19.35, 18.53],
  [22.1, 19.07],
  [25, 20.79],
]

function clock(t: number) {
  for (let i = 1; i < phases.length; i++) {
    const [a, from] = phases[i - 1]!
    const [b, to] = phases[i]!
    if (t < b) return THREE.MathUtils.lerp(from, to, (t - a) / (b - a))
  }
  return phases.at(-1)![1]
}

function lenses(t: number, camera: THREE.PerspectiveCamera, who: ReturnType<typeof fugetsuNight>) {
  const head = who.head.getWorldPosition(v())
  const lintel = v(DOOR_X, 0.56, DOOR_Z)
  if (t < 2.08) {
    const opens = ease(0.24, 1.81, t)
    frame(camera, {
      at: [-5.04 + 0.11 * opens, 1.64, 8.54],
      look: head.add(v(0.01, -0.035, -0.04)),
      fov: 32 + 5 * opens,
    })
  } else if (t < 5.96) {
    frame(camera, { at: [-3.81, 1.64, 6.58], look: head.add(v(-0.045, -0.3, 0)), fov: 51 })
  } else if (t < 10.65) {
    frame(camera, {
      at: [-8.21, 1.29, 6.74],
      look: head.lerp(lintel, 0.38).add(v(0.03, -0.04, 0.14)),
      fov: 60,
    })
  } else {
    const lowers = ease(13.65, 18.33, t)
    const nears = ease(20.97, 24.95, t)
    frame(camera, {
      at: [-8.23 + 0.58 * lowers + 0.18 * nears, 1.22 - 0.5 * lowers, 6.77 - 0.17 * nears],
      look: lintel
        .lerp(head, 0.51 - 0.28 * lowers)
        .add(v(0.02, -0.1 * lowers, 0.28 - 0.18 * nears)),
      fov: 56 + 3 * lowers - 4 * nears,
    })
  }
}

function doorwayGlow(
  t: number,
  door: ReturnType<typeof magicalDoor>,
  { channel, light }: { channel: THREE.Group; light: THREE.PointLight },
) {
  const wakes = arc(t, [0.55, 0.89, 1.63, 3.7])
  const wait = ease(13.16, 16.22, t)
  const opens = ease(18.65, 21.32, t)
  const shaft = 1.06 + 0.59 * wait - 1.31 * opens
  const tunnelVisible = door.leaf.rotation.y > 0.045
  door.aperture.visible = tunnelVisible
  channel.visible = tunnelVisible
  channel.scale.set(1, 1, shaft)
  light.intensity = 0.8 + 0.9 * wakes + 1.75 * wait + 2.1 * opens
}

export function build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const { scene, room, bedside } = bedroomAtNight()
  const who = fugetsuNight('idle')
  const phone = bedroomPhone(renderer)
  const door = magicalDoor(room)
  door.door.getObjectByName('magical-worm-tunnel')!.visible = false
  const channel = wormTunnel(true, false)
  door.door.add(channel)
  const spill = new THREE.PointLight(0xf8b482, 0.8, 4.1, 1.54)
  spill.position.set(DOOR_X + 0.07, 0.53, DOOR_Z + 0.25)
  const shade = skinExposure(who.root, false)
  scene.add(who.root, phone, door.door, spill)
  return (t: number) => {
    wormMotion(clock(t), { fugetsu: who, phone, handle: door.handle, leaf: door.leaf })
    doorwayGlow(t, door, { channel, light: spill })
    const alert = ease(0.52, 1.51, t)
    const doubts = arc(t, [7.21, 8.23, 10.05, 11.97])
    const settles = arc(t, [15.24, 16.36, 20.62, 24.43])
    const hearing = arc(t, [0.57, 0.99, 2.26, 3.38])
    who.head.rotation.y -= 0.21 * hearing
    face(who, {
      t: t + 1.7,
      look: -0.61 * hearing + 0.24 * doubts,
      details: {
        eye: 0.16 + 0.78 * alert - 0.11 * settles,
        brow: 0.19 + 0.35 * doubts + 0.17 * settles,
        mouthPress: 0.07 + 0.23 * settles,
        gazeY: -0.02 * doubts,
      },
    })
    shade(bedside.position, 0.85 + 0.1 * alert)
    lenses(t, camera, who)
    renderer.render(scene, camera)
  }
}
