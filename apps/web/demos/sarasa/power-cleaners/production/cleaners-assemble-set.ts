import * as T from 'three'
import { group } from '../models/geometry'
import { makeMinions } from '../models/manga-villains'
import { canyonX, summitY, summitZ } from './cleaners-cliff-set'
import { fusionHand } from './tour-manga-fusion'

export const formationZ = 1.53
const { smoothstep, lerp } = T.MathUtils
const tau = 2 * Math.PI
const order = ['pink', 'green', 'yellow', 'red', 'orange', 'purple', 'blue'] as const
const powder = new T.MeshStandardMaterial({
  color: 0xcda58a,
  transparent: true,
  opacity: 0.63,
  depthWrite: false,
})

export function makeChargingMinions(set: T.Group) {
  const root = group('les hommes de Graffino', set)
  const actors = makeMinions(root)
  const grit = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), powder.clone(), 32)
  grit.instanceMatrix.setUsage(T.DynamicDrawUsage)
  grit.frustumCulled = false
  root.add(grit)
  root.visible = false
  const fleck = new T.Object3D()

  return (time: number, attack?: number) => {
    root.visible = time >= 0.93
    const front = smoothstep(time, 4.65, 7.26)
    actors.forEach((actor, index) => {
      const row = index % 5
      const side = index < 5 ? -1 : 1
      const descend = smoothstep(time, 2.98 + row * 0.12, 4.95 + row * 0.14)
      const stride = Math.sin(time * 16.7 + index * 1.5)
      const height = summitY * (1 - descend)
      const z = lerp(-3.28, summitZ, (1 - descend) ** 0.72)
      const space = 1.58 + row * 0.91
      actor.position.set(
        side * (space - front * 0.19 * row),
        height + 0.22 * (1 - descend) + Math.abs(stride) * (0.026 + 0.19 * descend),
        z + front * (1.87 + 0.21 * (index % 3)) + 0.09 * stride,
      )
      actor.rotation.set(0.16 * descend - 0.07 * stride, -side * 0.12 * front, 0.16 * stride)
      actor.scale.setScalar(0.91 + 0.09 * ((index * 7) % 4))
      const thrown =
        attack === undefined ? 0 : smoothstep(attack, (index % 5) * 0.056, 3.37 + row * 0.18)
      actor.position.x += side * thrown * (2.1 + 0.19 * row)
      actor.position.y += (4.38 + row * 0.25) * Math.sin(thrown * Math.PI * 0.83) + thrown * 6.4
      actor.position.z -= thrown * (7.2 + 0.32 * row)
      actor.rotation.z += side * thrown * (3.4 + row * 0.32)
      actor.rotation.x += thrown * (4.7 - row * 0.27)
      actor.visible = thrown < 0.998
    })
    grit.visible = time > 4.29 && time < 9.4
    grit.material.opacity = 0.64 * (1 - smoothstep(time, 6.1, 9.4))
    for (let index = 0; index < grit.count; index++) {
      const n = (time * 0.94 + 0.613 * index) % 1
      const from = actors[index % actors.length].position
      const phase = n * Math.PI
      fleck.position.set(
        from.x + Math.cos(index * 9.2) * n * 0.86,
        from.y * 0.38 + 0.02 + Math.sin(phase) * 0.29,
        from.z - n * 1.29,
      )
      fleck.rotation.y = index * 0.87 + time
      fleck.scale.setScalar(Math.sin(phase) * (0.027 + (0.062 * (index % 4)) / 4))
      fleck.updateMatrix()
      grit.setMatrixAt(index, fleck.matrix)
    }
    grit.instanceMatrix.needsUpdate = true
  }
}

export function makeIndexInsert(set: T.Group) {
  const root = group('les sept index avant la fusion', set, [0, 1.29, formationZ])
  const fingers = order.map((id, i) => ({
    piece: fusionHand(root, id),
    angle: (i * tau) / order.length - 0.32,
  }))
  const spark = new T.PointLight(0xffc99e, 0, 3.4, 2)
  spark.position.set(0, 0.34, 0)
  root.add(spark)
  root.visible = false
  return (
    camera: T.PerspectiveCamera,
    timing: { time: number; from: number; closure?: number },
  ) => {
    const { time, from, closure = 0 } = timing
    root.visible = time >= from
    if (!root.visible) return
    const lock = smoothstep(time, from, 19.86)
    for (const [index, { piece, angle }] of fingers.entries()) {
      const arrive = smoothstep(time, from + index * 0.018, 19.83 + index * 0.014)
      const radius = lerp(1.48, 0.55, arrive) - 0.16 * closure
      piece.position.set(
        Math.sin(angle) * radius,
        0.028 * Math.cos(angle) * (1 - lock),
        Math.cos(angle) * radius,
      )
      piece.rotation.set(0.09 * (1 - arrive), angle + Math.PI, 0.075 * Math.sin(angle), 'YXZ')
    }
    spark.intensity = 3.2 * lock + 0.8 * closure
    camera.position.set(canyonX, lerp(4.9, 4.05, lock), formationZ + 0.041)
    camera.up.set(0, 0, -1)
    camera.lookAt(canyonX, 1.29, formationZ)
    camera.fov = 49
    camera.updateProjectionMatrix()
  }
}
