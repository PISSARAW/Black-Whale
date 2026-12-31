import * as T from 'three'
import { buildTsuchibokko } from '@black-whale/scene-kit/tour/silentMajoritySnake'
import { buildGuardianApparition } from '@black-whale/scene-kit/tour/apparitionGuardianView'
import { buildDragonApparition } from '@black-whale/scene-kit/tour/apparitionDragonView'
import { guardianCoin } from './succession'
import { group, kit, part, reach } from './encounters'
import type { Actor } from './performances'

const { PI, sin, cos } = Math
const ease = T.MathUtils.smoothstep
const V = T.Vector3
const ink = 0x211c31
export function apparition(a: Actor, doll: Actor) {
  doll.figure.name = 'masked-puppet'
  const y = doll.head.position.y
  return (t: number, p: number) => {
    const emerge = ease(t, 0.21, 0.69) * p
    const recoil = sin(PI * ease(t, 0.57, 1.04))
    a.figure.position.x = -0.134 * p - 0.047 * recoil
    a.pose(0.62 * p, 0.21 * p, 0.1)
    a.head.rotation.y += 0.57 * p
    a.head.rotation.z += 0.24 * recoil
    reach(a, 1, new V(0.06, -0.48 + 0.296 * p, 0.23))
    reach(a, 0, new V(-0.187, -0.49 + 0.32 * p, 0.21))
    doll.figure.scale.setScalar(0.54 * emerge)
    doll.figure.position.set(0.19, -0.021 - y * 0.54 * emerge + 0.031 * sin(6 * t), 0.1)
    doll.figure.rotation.y = -0.57 + 0.32 * sin(4 * t)
    doll.head.rotation.z = 0.21 * sin(7 * t)
  }
}
function ambush(scene: T.Scene, a: Actor) {
  const snakes = Array.from({ length: 4 }, () => {
    const root = group(scene, 'tsuchibokko')
    buildTsuchibokko({ ...a.seen, kind: 'blood-snake', size: 0.136 }, kit(root))
    return root
  })
  const y = a.figure.position.y
  return (t: number, p: number) => {
    const fall = ease(t, 1.25, 1.95) * p
    a.pose(0.21 * p, 0.14 * p, 0.2)
    a.figure.position.y = y - 0.2 * fall
    a.head.rotation.x += 0.51 * fall
    for (const i of [0, 1])
      reach(a, i, new V((i ? 1 : -1) * 0.142, -0.48 + 0.29 * p - 0.2 * fall, 0.258))
    snakes.forEach((s, i) => {
      const side = i % 2 ? 1 : -1
      const u = ease(t, 0.21 + i * 0.149, 0.71 + i * 0.149) * p
      s.position.set(
        side * (0.48 - 0.285 * u),
        -0.49 - 0.2 * fall + 0.17 * u - (i > 1 ? 0.122 : 0),
        0.26 + i * 0.026,
      )
      s.rotation.set(0.16, -side * 0.65, side * (0.57 * u + 0.11 * sin(t * 16 + i)))
      s.scale.setScalar(u)
    })
  }
}
function pinion(scene: T.Scene, a: Actor) {
  const plume = group(scene, 'pinion')
  part(plume, new T.CylinderGeometry(0.003, 0.005, 0.244, 7), ink)
  for (let i = 0; i < 13; i++)
    for (const side of [-1, 1]) {
      const vane = part(plume, new T.SphereGeometry(1, 8, 6), i % 3 ? 0x204069 : 0x3984b4)
      const width = 0.038 * sin((PI * (i + 1)) / 14)
      vane.scale.set(0.008, width, 0.006)
      vane.position.set(side * width * 0.61, -0.063 + 0.014 * i, 0.003)
      vane.rotation.z = -side * 0.76
    }
  const echoes = [0, 1, 2].map(() =>
    part(scene, new T.TorusGeometry(0.164, 0.006, 6, 36), 0xe2fcff),
  )
  return (t: number, p: number) => {
    a.pose(-0.37 * p, 0.27 * p, 0.17)
    reach(a, 0, new V(-0.133, -0.48 + 0.269 * p, 0.335))
    a.hand.getWorldPosition(plume.position)
    plume.position.z += 0.066
    plume.position.y += 0.16 * (1 - p)
    plume.rotation.z = -0.49 + 0.19 * sin(6 * t)
    plume.scale.setScalar(p)
    echoes.forEach((e, i) => {
      const u = ease(t, 0.71 + i * 0.236, 1.36 + i * 0.236)
      e.position.copy(plume.position)
      e.scale.setScalar(u * 1.72)
      e.material.transparent = true
      e.material.opacity = sin(PI * u)
    })
  }
}
function balance(scene: T.Scene, a: Actor) {
  const coin = guardianCoin(scene)
  const beam = group(scene, 'balance')
  part(beam, new T.BoxGeometry(0.47, 0.016, 0.018), 0xd8a545)
  const pans = [-1, 1].map((side) => {
    const hanger = new T.Group()
    hanger.position.x = side * 0.19
    beam.add(hanger)
    const pan = part(hanger, new T.CylinderGeometry(0.098, 0.062, 0.032, 20), 0xf4c972)
    pan.position.y = -0.168
    pan.name = side < 0 ? 'coin-pan' : 'weight-pan'
    for (const dir of [-1, 1]) {
      const cord = part(hanger, new T.CylinderGeometry(0.003, 0.003, 0.174), 0xf9cb72)
      cord.position.set(dir * 0.036, -0.08, -0.013)
      cord.rotation.z = dir * 0.422
    }
    return hanger
  })
  part(pans[1], new T.CylinderGeometry(0.052, 0.063, 0.071, 12), 0x6e5f65).position.y = -0.114
  return (t: number, p: number) => {
    a.pose(0.31 * p, 0.22 * p, 0.28)
    const drop = ease(t, 0.47, 1.11)
    beam.position.set(0, -0.406 + 0.144 * p, 0.3)
    beam.rotation.z = p * (-0.18 + 0.45 * drop + 0.139 * sin(19 * t) * sin(PI * ease(t, 1, 1.83)))
    pans.forEach((pan) => (pan.rotation.z = -beam.rotation.z))
    coin.position.copy(pans[0].localToWorld(new V(0, -0.0839, 0.02)))
    coin.position.y += 0.427 * (1 - drop * drop)
    coin.scale.setScalar(0.681 * p)
    coin.rotation.y = PI * 2 * drop
    reach(a, 0, new V(-0.205, -0.43 + 0.32 * p - 0.44 * drop, 0.227))
    reach(a, 1, beam.position.clone())
  }
}
function laboratory(scene: T.Scene, a: Actor) {
  const toad = group(scene, 'tubeppa')
  buildGuardianApparition({ ...a.seen, kind: 'toad', size: 0.116, colour: 0x619373 }, kit(toad))
  const tail = toad.getObjectByName('tubeppa-tail')!
  const bubbles = Array.from({ length: 12 }, () =>
    part(scene, new T.SphereGeometry(0.023, 12, 8), 0xd3ff86),
  )
  return (t: number, p: number) => {
    a.pose(0.47 * p, 0.25 * p, 0.13)
    a.figure.position.x = -0.116 * p
    a.head.rotation.y += 0.36 * p
    reach(a, 1, new V(0.138, -0.449, 0.214))
    toad.position.set(0.16, -0.478 + 0.206 * p + 0.023 * sin(9 * t), 0.298)
    toad.rotation.y = -0.47 + 0.19 * sin(t * 4)
    toad.scale.setScalar(p)
    tail.rotation.y = 0.54 * sin(6 * t)
    bubbles.forEach((b, i) => {
      const u = ease(t, 0.45 + i * 0.087, 1.28 + i * 0.087)
      b.position
        .copy(toad.position)
        .add(new V(-0.04 + 0.081 * sin(i + 6 * u), -0.041 + 0.407 * u, 0.144))
      b.scale.setScalar(p * sin(PI * u))
    })
  }
}
function refusal(scene: T.Scene, a: Actor) {
  const dragon = group(scene, 'guard-dragon')
  const head = buildDragonApparition(
    { ...a.seen, kind: 'dragon', variant: 'aggressive', size: 0.121, colour: 0x6696a7 },
    kit(dragon),
  )!
  const barrier = group(scene, 'sealed-room')
  for (const side of [-1, 1]) {
    part(barrier, new T.BoxGeometry(0.034, 0.88, 0.054), ink).position.x = 0.195 * side
    const bar = part(barrier, new T.BoxGeometry(0.463, 0.037, 0.023), 0xf7ba55)
    bar.rotation.z = side * 0.57
    bar.position.y = -0.117
  }
  part(barrier, new T.BoxGeometry(0.424, 0.033, 0.055), ink).position.y = 0.422
  return (t: number, p: number) => {
    a.figure.position.x = -0.139 * p
    a.pose(0.43 * p, 0.21 * p, 0.19)
    reach(a, 1, new V(0.029, -0.414 + 0.256 * p, 0.283))
    dragon.position.set(0.182, -0.516 + 0.234 * p, 0.15)
    dragon.rotation.y = -0.46
    dragon.scale.setScalar(p)
    head.rotation.x = 0.24 * sin(t * 7)
    barrier.position.set(0.211, -0.201, 0.389)
    barrier.scale.set(p, ease(t, 0.71, 1.26) * p, p)
  }
}
function game(scene: T.Scene, a: Actor) {
  const pad = group(scene, 'gamepad')
  part(pad, new T.BoxGeometry(0.324, 0.132, 0.064), ink)
  for (const i of [-1, 1]) {
    const grip = part(pad, new T.CapsuleGeometry(0.048, 0.073, 4, 10), ink)
    grip.position.set(i * 0.132, -0.029, 0)
    grip.rotation.z = i * 0.28
    part(pad, new T.SphereGeometry(0.024, 12, 8), i < 0 ? 0x70e2ff : 0xf776ae).position.set(
      i * 0.097,
      0.032,
      0.039,
    )
  }
  const levels = group(scene, 'level-up')
  for (let i = 0; i < 7; i++) {
    const bar = part(levels, new T.BoxGeometry(0.027, 0.043, 0.009), 0xffe978)
    bar.position.x = (i - 3) * 0.035
  }
  return (t: number, p: number) => {
    a.pose(-0.24 * p, 0.19 * p, 0.18)
    a.head.rotation.x += 0.251 * p
    pad.position.set(0, -0.496 + 0.118 * p, 0.26)
    pad.rotation.z = 0.138 * sin(t * 13) * p
    for (const i of [0, 1])
      reach(a, i, pad.localToWorld(new V((i ? 1 : -1) * 0.142, -0.044, 0.039)))
    levels.position.copy(pad.position).add(new V(0, 0.141, 0.02))
    levels.children.forEach((bar, i) => {
      const u = ease(t, 0.36 + i * 0.153, 0.49 + i * 0.153)
      bar.scale.setScalar(p * u * (1 + 0.29 * sin(PI * ease(t, 1.45, 1.72))))
    })
  }
}
function finale(scene: T.Scene, a: Actor) {
  const mic = group(scene, 'microphone')
  const grille = part(mic, new T.SphereGeometry(0.043, 16, 12), 0x575560)
  part(mic, new T.CylinderGeometry(0.026, 0.017, 0.19, 12), ink).position.y = -0.12
  part(mic, new T.CylinderGeometry(0.029, 0.029, 0.019, 12), 0xfebf45).position.y = -0.052
  const lip = a.head.getObjectByName('face-mouth')!
  const digits = group(scene, 'centenary')
  part(digits, new T.BoxGeometry(0.031, 0.158, 0.024), 0xffec96).position.x = -0.133
  const serif = part(digits, new T.BoxGeometry(0.053, 0.028, 0.024), 0xffec96)
  serif.position.set(-0.148, 0.057, 0)
  serif.rotation.z = 0.65
  for (const x of [-0.023, 0.113]) {
    const zero = part(digits, new T.TorusGeometry(0.064, 0.016, 8, 32), 0xffec96)
    zero.position.x = x
    zero.scale.x = 0.79
  }
  part(digits, new T.BoxGeometry(0.419, 0.213, 0.019), ink).position.z = -0.029
  for (const sign of [-1, 1])
    part(digits, new T.BoxGeometry(0.411, 0.009, 0.021), 0xe44c59).position.set(
      0,
      0.098 * sign,
      -0.024,
    )
  const confetti = Array.from({ length: 42 }, (_, i) =>
    part(
      scene,
      new T.BoxGeometry(0.017, 0.041, 0.004),
      [0xff4362, 0xffffed, 0x24bcb1, 0x8052b2][i % 4],
    ),
  )
  const y = a.figure.position.y
  return (t: number, p: number) => {
    a.figure.position.set(-0.068 * p, y - 0.049, 0)
    a.pose(0.22 * p, 0.22 * p, 0.24)
    mic.position
      .set(-0.18, -0.411, 0.24)
      .lerp(lip.getWorldPosition(new V()).add(new V(-0.045, -0.048, 0.053)), p)
    mic.rotation.z = -0.49
    reach(a, 0, mic.localToWorld(new V(0, -0.127, 0)))
    grille.scale.y = 1 + 0.075 * sin(t * 38) * p
    reach(a, 1, new V(0.23, -0.431 + 0.316 * p, 0.194))
    const burst = ease(t, 0.65, 1.05) * p
    digits.position.set(0.044, -0.386, 0.382)
    digits.scale.setScalar(burst * (1 + 0.19 * sin(PI * burst)))
    digits.rotation.z = 0.09
    confetti.forEach((c, i) => {
      const u = ease(t, 0.76 + (i % 7) * 0.042, 2.13 + (i % 7) * 0.041)
      const angle = i * 2.4
      c.position.set(
        0.063 + 0.53 * cos(angle) * u,
        -0.329 + (0.74 + 0.27 * sin(angle)) * 4 * u * (1 - u) - 0.37 * u,
        0.205 + 0.13 * sin(angle),
      )
      c.rotation.set(i + t * 7, 8 * t, angle + 9 * t)
      c.scale.setScalar(sin(PI * u) * p)
    })
  }
}
export const centenary = {
  barrigen: ambush,
  shedule: pinion,
  tenftory: balance,
  maor: laboratory,
  vergei: refusal,
  gelato: game,
  'kakin-announcer': finale,
}
