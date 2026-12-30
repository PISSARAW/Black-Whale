import { arm } from './arms'
import { movement, type Motion } from './motion'
import * as T from 'three'
import { form, group, oval, line, limb, panel, cream, gold, ink, skin, mesh } from './model'
import { portrait } from './face'

const wine = 0x8c2639,
  teal = 0x164349
function waistcoat(body: T.Group) {
  form(
    body,
    [
      [0.77, 0.172, 0.12],
      [1.04, 0.179, 0.119],
      [1.24, 0.209, 0.145],
      [1.365, 0.226, 0.127],
      [1.423, 0.188, 0.095],
      [1.46, 0.079, 0.077],
    ],
    teal,
  )
  limb(
    body,
    [
      [0, 1.399, 0],
      [0, 1.562, 0.015],
    ],
    { ra: 0.086, rb: 0.072, color: skin },
  )
  for (const s of [-1, 1]) {
    panel(
      body,
      [
        [0, 1.13, 0.14],
        [s * 0.128, 1.428, 0.09],
        [s * 0.057, 1.467, 0.075],
        [0, 1.43, 0.107],
      ],
      cream,
    )
    panel(
      body,
      [
        [0, 1.129, 0.143],
        [s * 0.134, 1.435, 0.092],
        [s * 0.175, 1.406, 0.087],
        [s * 0.129, 1.362, 0.126],
        [s * 0.159, 1.334, 0.117],
      ],
      0x23575a,
    )
    line(
      body,
      [
        [s * 0.127, 1.429, 0.097],
        [s * 0.101, 1.34, 0.138],
        [0, 1.13, 0.143],
      ],
      { r: 0.0033, color: gold },
    )
    panel(
      body,
      [
        [0, 1.418, 0.115],
        [s * 0.084, 1.49, 0.044],
        [s * 0.111, 1.436, 0.081],
        [s * 0.077, 1.361, 0.137],
      ],
      cream,
    )
    oval(body, [s * 0.042, 1.391, 0.153], { size: [0.043, 0.031, 0.019], color: wine }).rotation.z =
      s * 0.16
    oval(body, [s * 0.038, 1.391, 0.168], {
      size: [0.024, 0.008, 0.003],
      color: 0x5c1527,
    }).rotation.z = s * 0.13
  }
  oval(body, [0, 1.392, 0.166], { size: [0.023, 0.024, 0.021], color: 0xb23848 })
  for (const y of [1.315, 1.254, 1.195, 1.117, 1.054])
    oval(body, [0, y, 0.15], { size: [0.008, 0.008, 0.006], color: y < 1.15 ? gold : ink })
  line(
    body,
    [
      [0, 1.12, 0.148],
      [0.063, 1.08, 0.14],
      [0.116, 1.102, 0.128],
      [0.156, 1.18, 0.103],
    ],
    { r: 0.0024, color: gold },
  )
  line(
    body,
    [
      [0.105, 1.244, 0.134],
      [0.169, 1.255, 0.097],
    ],
    { r: 0.007, color: ink },
  )
  panel(
    body,
    [
      [0.115, 1.247, 0.134],
      [0.136, 1.279, 0.119],
      [0.143, 1.262, 0.113],
      [0.16, 1.277, 0.102],
      [0.162, 1.258, 0.1],
    ],
    cream,
  )
  for (const s of [-1, 1])
    limb(
      body,
      [
        [s * 0.092, 0.86, 0],
        [s * 0.105, 0, 0],
      ],
      { ra: 0.086, rb: 0.062, color: ink },
    )
}
export function host(scene: T.Scene) {
  const body = group(scene)
  const waist = group(body, [0, 0.99, 0])
  const torso = group(waist, [0, -0.99, 0])
  waistcoat(torso)
  const face = portrait(torso)
  const left = arm(body, -1),
    right = arm(body, 1)
  const towel = group(body)
  mesh(towel, new T.BoxGeometry(0.185, 0.012, 0.216), { color: cream })
  for (const x of [-0.072, -0.063, 0.063, 0.072])
    mesh(towel, new T.BoxGeometry(0.004, 0.013, 0.217), { color: teal, at: [x, 0, 0] })
  const spoon = group(body)
  limb(
    spoon,
    [
      [0, 0, 0],
      [0, 0.248, 0],
    ],
    { ra: 0.0028, rb: 0.0028, color: gold },
  )
  oval(spoon, [0, 0.255, 0], { size: [0.007, 0.007, 0.007], color: gold })
  let previous = 0
  return {
    body,
    animate(m: Motion) {
      const { time, voice } = m
      const pose = movement(m)
      const { look, bow, lean, rest, order } = pose
      const angle = T.MathUtils.damp(waist.rotation.x, lean, 12, Math.max(0, time - previous))
      previous = time
      waist.rotation.set(angle, Math.sin(0.89 * time) * 0.023, Math.sin(time * 0.7) * 0.009)
      waist.position.y = 0.99 + 0.003 * Math.sin(time * 2.15) - 0.008 * bow
      face(time, voice, { look, bow, lift: rest.lift })
      waist.updateMatrixWorld(true)
      left(torso, time, pose.left)
      right(torso, time, pose.right)
      towel.visible = rest.wipe > 0.12
      towel.position.set(rest.point[0] - 0.009, 1.061, rest.point[2] + 0.066)
      towel.scale.setScalar(rest.wipe)
      towel.rotation.y = 0.17 * Math.sin(5.45 * time)
      spoon.visible = order.stirring > 0.24
      spoon.position.set(order.x + order.dx, 1.123 + 0.175 * (1 - order.stirring), 0.333 + order.dz)
      spoon.scale.y = order.stirring
      spoon.rotation.z = -order.dx * 3.2
      return order
    },
  }
}
