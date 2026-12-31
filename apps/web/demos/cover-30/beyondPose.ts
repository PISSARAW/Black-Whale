import * as T from 'three'
import { humanHandRig, smoothHumanHand } from '@black-whale/scene-kit/tour/humanHandRig'
import { humanFootRig } from '@black-whale/scene-kit/tour/humanFootRig'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import type { HumanFigure } from '@black-whale/scene-kit/tour/humanFigure'
import type { AnimatedHuman } from '@black-whale/scene-kit/tour/humanAnimation'

const strips = 30

interface RobeGuide {
  waist: T.Vector3
  knees: readonly T.Vector3[]
}

function lapRobe(scene: T.Scene, colour: number) {
  const shape = new T.PlaneGeometry(1, 1, strips, strips)
  const material = new T.MeshStandardMaterial({
    color: colour,
    roughness: 0.95,
    side: T.DoubleSide,
    vertexColors: true,
  })
  const robe = new T.Mesh(shape, material)
  robe.name = 'beyond-seated-lap-robe'
  robe.frustumCulled = false
  scene.add(robe)
  const vertices = shape.getAttribute('position')
  const colourBuffer = new T.Float32BufferAttribute(vertices.count * 3, 3)
  shape.setAttribute('color', colourBuffer)
  return ({ waist, knees }: RobeGuide) => {
    const [left, right] = knees
    const centre = left.clone().lerp(right, 0.5)
    for (let row = 0; row <= strips; row++) {
      const t = row / strips
      for (let column = 0; column <= strips; column++) {
        const u = column / strips
        const flank = Math.abs(u * 2 - 1)
        const knee = left.clone().lerp(right, u)
        const stretch = T.MathUtils.smoothstep(t, 0, 0.58)
        const hanging = T.MathUtils.smoothstep(t, 0.44, 1)
        const ridge = Math.sin(t * 19.5 + flank * 5 + Math.sin(u * 17) * 0.4)
        const pleat = Math.sin(u * 55 + t * 7) * (0.25 + 0.75 * flank)
        const x = T.MathUtils.lerp(
          waist.x + (u * 2 - 1) * 0.22,
          knee.x + (u * 2 - 1) * 0.205,
          stretch,
        )
        const y =
          T.MathUtils.lerp(waist.y - 0.025, knee.y + 0.075 - 0.12 * (1 - flank), stretch) -
          hanging * (0.385 - 0.036 * flank) +
          0.014 * ridge * Math.sin(Math.PI * t)
        const z =
          T.MathUtils.lerp(waist.z + 0.17, centre.z + 0.197 - flank * 0.005, stretch) +
          0.026 * ridge * Math.sin(Math.PI * t) +
          0.015 * pleat * stretch -
          0.1 * flank ** 12 * stretch
        const index = row * (strips + 1) + column
        vertices.setXYZ(index, x, y, z)
        const tone = 0.91 + 0.065 * ridge + 0.06 * pleat
        colourBuffer.setXYZ(index, tone, tone, tone)
      }
    }
    vertices.needsUpdate = true
    colourBuffer.needsUpdate = true
    shape.computeVertexNormals()
  }
}

function orientWorld(joint: T.Object3D, rotation: T.Euler) {
  const desired = new T.Quaternion().setFromEuler(rotation)
  const parent = joint.parent!.getWorldQuaternion(new T.Quaternion()).invert()
  joint.quaternion.copy(parent.multiply(desired))
}

function placeBeneathRobe(model: HumanFigure, rig: AnimatedHuman) {
  const targets = [new T.Vector3(-0.535, 0.1, 0.48), new T.Vector3(0.56, 0.1, 0.46)]
  targets.forEach((foot, index) => {
    const sign = index === 0 ? -1 : 1
    reachHumanLimb(
      { root: rig.legs[index], hinge: rig.knees[index], end: model.joints.feet[index] },
      foot,
      { pole: new T.Vector3(foot.x + sign * 0.54, 0.67, 0.29) },
    )
    orientWorld(model.joints.feet[index], new T.Euler(0, sign * 0.29, 0))
  })
  return rig.knees.map((knee) => knee.getWorldPosition(new T.Vector3()))
}

function placeHands(model: HumanFigure, rig: AnimatedHuman, knees: readonly T.Vector3[]) {
  const [left, right] = knees
  const targets = [
    left.clone().add(new T.Vector3(-0.01, 0.125, 0.08)),
    right.clone().add(new T.Vector3(0.138, -0.055, 0.075)),
  ]
  targets.forEach((hand, index) => {
    const sign = index === 0 ? -1 : 1
    reachHumanLimb(
      { root: rig.arms[index], hinge: model.joints.elbows[index], end: model.joints.hands[index] },
      hand,
      { pole: new T.Vector3(hand.x + sign * 0.4, hand.y + 0.3, hand.z - 0.25) },
    )
    orientWorld(
      model.joints.hands[index],
      new T.Euler(index === 0 ? -0.28 : 0.18, sign * 0.11, sign * -0.19),
    )
  })
}

export function beyondSeated({
  scene,
  model,
  rig,
}: {
  scene: T.Scene
  model: HumanFigure
  rig: AnimatedHuman
}) {
  model.root.getObjectByName('beyond-loose-robe')!.visible = false
  model.root.getObjectByName('beyond-robe-folds')!.visible = false
  const drape = lapRobe(scene, 0xa39e92)
  model.joints.feet.forEach((foot) => humanFootRig(foot)?.setDetailed(false))
  model.joints.hands.forEach((hand) => {
    smoothHumanHand(T, hand)
    humanHandRig(hand)?.pose('guard', 0.45)
  })
  return (time: number) => {
    const breath = Math.sin(time * 1.15) * 0.008
    const lift = T.MathUtils.smoothstep(time, 21.3, 25.3)
    model.animate(time, 'idle', {
      expression: { id: 'sourire/sourire-discret', intensity: 0.7 + 0.25 * lift },
      motion(body) {
        body.figure.position.set(0, -0.46 + breath, -0.38)
        body.figure.rotation.set(0.43 + breath, -0.035, -0.092)
        body.head.rotation.set(-0.1 - 0.18 * lift, 0.031, 0.082)
        body.legs.forEach((leg, index) => {
          leg.rotation.set(-1.39, index === 0 ? -0.67 : 0.67, 0)
          body.knees[index].rotation.x = 1.59
        })
      },
    })
    const knees = placeBeneathRobe(model, rig)
    placeHands(model, rig, knees)
    const waist = rig.figure.localToWorld(new T.Vector3(0, 1.01, 0))
    drape({ waist, knees })
  }
}
