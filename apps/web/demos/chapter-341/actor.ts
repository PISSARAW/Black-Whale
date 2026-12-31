import * as T from 'three'
import { buildHumanFigure, type HumanLook } from '@black-whale/scene-kit/tour/humanFigure'
import { humanAnimationRig } from '@black-whale/scene-kit/tour/humanAnimation'
import {
  humanHandRig,
  smoothHumanHand,
  type HumanHandRig,
} from '@black-whale/scene-kit/tour/humanHandRig'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import { flat, receiveLight } from '../succession-opening/stage'

export const ease = T.MathUtils.smoothstep
export const LUNGE = 24.9
export const TIP = 28.43
export const approach = (time: number) =>
  0.44 * ease(time, 0.55, 3.2) + 0.32 * ease(time, 3.75, 6.05) + 0.24 * ease(time, 6.55, 8.7)
export const hold = (time: number, marks: [number, number, number, number]) =>
  ease(time, marks[0], marks[1]) - ease(time, marks[2], marks[3])
export const feint = (time: number) => hold(time, [14.85, 15.36, 15.73, 16.8])
export const pull = (time: number) => ease(time, LUNGE + 1.0, LUNGE + 2.35)

function addScar(root: T.Object3D, head: T.Object3D) {
  const skin = head.getObjectByName('manga-face')!.children[1]
  const healedSkin = new T.MeshStandardMaterial({ color: 0x603e35, roughness: 0.9 })
  root.updateMatrixWorld(true)
  for (const sign of [-1, 1]) {
    const ray = new T.Raycaster()
    const points = Array.from({ length: 10 }, (_, index) => {
      const t = index / 9
      const x = sign * (-0.083 + 0.151 * t)
      const y = 0.176 - 0.193 * t + 0.007 * Math.sin(index * 2.45)
      const front = head.localToWorld(new T.Vector3(x, y, 0.8))
      ray.set(
        front,
        head
          .localToWorld(new T.Vector3(x, y, -0.8))
          .sub(front)
          .normalize(),
      )
      const hit = ray.intersectObject(skin, false)[0]
      const mark = hit ? head.worldToLocal(hit.point) : new T.Vector3(x, y, 0.157)
      mark.z += 0.0025
      return mark
    })
    const line = new T.CatmullRomCurve3(points)
    head.add(new T.Mesh(new T.TubeGeometry(line, 22, 0.0039, 7, false), healedSkin))
  }
}

function grip(
  hand: T.Object3D,
  palm: HumanHandRig,
  {
    time,
    raised,
    lunge,
    side,
    delay,
  }: { time: number; raised: number; lunge: number; side: 1 | -1; delay: number },
) {
  const closing = ease(time, LUNGE + 0.1 + delay, LUNGE + 0.55 + delay)
  const look = new T.Euler(
    -0.2 * raised - 0.17 * lunge + 0.16 * closing,
    side * (-0.29 * raised - 0.44 * lunge),
    side * (2.92 * raised - 0.95 * lunge),
  )
  const world = new T.Quaternion().setFromEuler(look)
  const inverse = hand.parent!.getWorldQuaternion(new T.Quaternion()).invert()
  hand.rotation.set(0, 0, 0)
  hand.quaternion.slerp(inverse.multiply(world), raised)
  palm.pose('guard', 0.52 * raised + 0.31 * closing)
  palm.fingers.forEach(({ proximal, middle, distal }, index) => {
    const stagger = (side === 1 ? index : 3 - index) * 0.045 + delay
    const curl = ease(time, LUNGE + 0.1 + stagger, LUNGE + 0.48 + stagger)
    proximal.rotation.z = (index - 1.5) * 0.156 * raised * (1 - 0.4 * curl)
    proximal.rotation.x -= curl * 0.56
    middle.rotation.x -= curl * 0.91
    distal.rotation.x -= curl * 0.46
  })
  palm.thumb.proximal.rotation.z = side * (-0.72 - 0.26 * raised + 0.4 * closing)
}

export function beyondActor(scene: T.Scene) {
  const seen: HumanLook = {
    id: 'beyond-netero',
    kind: 'avatar',
    spaceId: 'chapter-341',
    tierId: 'chapter',
    at: [0, 0],
    y: 0,
    size: 0.42,
    colour: 0xe7a55c,
    stage: 0,
    hidden: false,
    human: { identity: 'beyond-netero', role: 'witness', pose: 'idle', aura: 'none' },
  }
  const model = buildHumanFigure({ THREE: T, seen, glow: flat })
  const rig = humanAnimationRig(model.turns)!
  const [hand, otherHand] = model.joints.hands
  const palm = humanHandRig(hand)!
  const otherPalm = humanHandRig(otherHand)!
  receiveLight(model.root)
  smoothHumanHand(T, hand)
  smoothHumanHand(T, otherHand)
  addScar(model.root, rig.head)
  const skin = new T.MeshStandardMaterial({
    color: 0xdeab77,
    roughness: 0.66,
    emissive: 0xffb546,
    emissiveIntensity: 0,
  })
  palm.mesh.material = skin
  otherPalm.mesh.material = skin.clone()
  const beard = rig.head.getObjectByName('signature-beard')
  if (beard) beard.position.z += 0.038
  scene.add(model.root)

  const palmCentre = new T.Vector3(0, 0.008, 0.017)
  const headDepth = rig.head.position.z
  const eyes = [
    rig.head.getObjectByName('face-eye-left')!,
    rig.head.getObjectByName('face-eye-right')!,
  ]
  const up = new T.Vector3(0, 1, 0)
  const eyeCentre = new T.Vector3()
  const lensDirection = new T.Matrix4()
  const lensRotation = new T.Quaternion()
  const parentRotation = new T.Quaternion()
  const mark = new T.Vector3()
  const otherMark = new T.Vector3()
  const rightLiftTarget = new T.Vector3()
  const bentArmTarget = new T.Vector3()
  const edgeProjection = new T.Vector3()
  function lookAtLens(lens: T.Vector3, weight: number) {
    if (weight <= 0) return
    eyes[0].getWorldPosition(eyeCentre).lerp(eyes[1].getWorldPosition(new T.Vector3()), 0.5)
    lensDirection.lookAt(lens, eyeCentre, up)
    lensRotation.setFromRotationMatrix(lensDirection)
    rig.head.parent!.getWorldQuaternion(parentRotation).invert()
    rig.head.quaternion.slerp(parentRotation.multiply(lensRotation), weight)
  }

  function animate(time: number) {
    const advance = approach(time)
    const probe = feint(time)
    const raise = ease(time, 4.9, 10.1)
    const reach =
      0.54 * ease(time, 10.25, 15.6) + 0.34 * ease(time, 17.5, 22.2) + 0.12 * ease(time, 22.4, 23.7)
    const lunge = ease(time, LUNGE - 0.62, LUNGE)
    const lowerGrip = ease(time, LUNGE - 0.81, LUNGE - 0.03)
    const rightLift = ease(time, LUNGE - 2.45, LUNGE - 0.88)
    const reachRight = ease(time, LUNGE - 1.08, LUNGE + 0.105)
    const rightLead = rightLift * (1 - reachRight)
    const wristTurn = ease(time, LUNGE - 0.34, LUNGE + 0.105)
    const inspection = pull(time)
    const aura = ease(time, 9.1, 16.25)
    const lean = 0.55 * ease(time, 0.72, 2.6) + 0.45 * ease(time, 5.1, 8.4)
    const recoil = hold(time, [LUNGE - 0.97, LUNGE - 0.64, LUNGE - 0.44, LUNGE - 0.09])
    const gait = hold(time, [0.55, 0.86, 8.35, 8.8]) * Math.sin(time * Math.PI * 0.83)
    const breathe = 0.002 * Math.sin(time * 1.24) * (1 - 0.8 * reach)
    const forward =
      -0.31 * (1 - advance) + 0.028 * lean + 0.037 * probe - 0.046 * recoil + 0.11 * lunge
    model.root.position.set(0.055 + 0.023 * gait, 0.014 * Math.abs(gait), forward)
    model.root.rotation.y = -0.31 + 0.23 * lean + 0.055 * lunge
    model.animate(time, 'idle', {
      expression: {
        id: 'menace/regard-meurtrier',
        intensity: 0.88 + 0.12 * lean,
        fade: 0,
        secondary: {
          id: 'menace/anticipation-predatrice',
          weight: 0.46 * ease(time, 22.0, 23.75) - 0.39 * inspection,
        },
      },
      motion(body) {
        body.figure.position.z += 0.032 * lean
        body.figure.rotation.x = 0.025 + 0.12 * lean + 0.13 * lunge + breathe
        body.head.position.z = headDepth + 0.062 * inspection
        body.head.rotation.set(
          0.26 - 0.15 * lean - 0.059 * reach - 0.12 * inspection,
          0.06 + 0.02 * lean - 0.095 * inspection,
          -0.055 + 0.048 * lean + 0.048 * inspection,
        )
        body.arms[1].rotation.set(
          -0.23 * lean + 0.15 * gait - 0.42 * rightLead,
          0,
          -0.15 - 0.16 * rightLead,
        )
        model.joints.elbows[1].rotation.x = -0.36 * lean - 0.44 * rightLead
        body.arms[0].rotation.set(-1.38 * raise - 0.13 * lunge, 0.1, -0.13)
        model.joints.elbows[0].rotation.x = -0.22 - 0.43 * raise - 0.19 * recoil
      },
    })
    mark.set(
      -0.29 + 0.039 * raise * (1 - reach) + 0.159 * reach + 0.066 * probe + 0.104 * lunge,
      1.07 + 0.665 * raise + 0.028 * reach + 0.037 * probe - 0.024 * lowerGrip,
      0.13 +
        0.255 * raise +
        0.26 * reach -
        0.31 * (1 - advance) +
        0.13 * probe -
        0.066 * recoil +
        0.2 * lunge,
    )
    reachHumanLimb({ root: rig.arms[0], hinge: model.joints.elbows[0], end: hand }, mark, {
      weight: ease(time, 4.65, 6.7),
      pole: new T.Vector3(-0.49, 1.14, 0.29).lerp(new T.Vector3(-0.64, 1.29, 0.4), lunge),
    })
    grip(hand, palm, { time, raised: raise, lunge: wristTurn, side: 1, delay: 0 })
    function placeRightHand(camera: T.Camera) {
      if (rightLift > 0) {
        hand.getWorldPosition(otherMark)
        otherMark.set(otherMark.x + 0.128, otherMark.y + 0.008, otherMark.z - 0.015)
        otherHand.getWorldPosition(rightLiftTarget)
        bentArmTarget.set(0.27, 1.62, forward + 0.3)
        rightLiftTarget.lerp(bentArmTarget, rightLift)
        otherMark.lerp(rightLiftTarget, 1 - reachRight)
        const guide = hold(time, [LUNGE - 2.45, LUNGE - 1.65, LUNGE + 0.17, LUNGE + 0.49])
        const edgeX = 0.77 + 0.045 * reachRight
        edgeProjection.copy(otherMark).project(camera)
        edgeProjection.x = T.MathUtils.lerp(edgeProjection.x, edgeX, guide)
        edgeProjection.y -= Math.max(0, edgeProjection.y + 0.28) * guide
        otherMark.copy(edgeProjection.unproject(camera))
        reachHumanLimb(
          { root: rig.arms[1], hinge: model.joints.elbows[1], end: otherHand },
          otherMark,
          {
            weight: ease(time, LUNGE - 2.45, LUNGE - 1.78),
            pole: new T.Vector3(0.65, 1.36, 0.34),
          },
        )
      }
      grip(otherHand, otherPalm, {
        time,
        raised: reachRight,
        lunge: wristTurn,
        side: -1,
        delay: 0.11,
      })
    }
    skin.emissiveIntensity = aura * (0.13 + 0.05 * Math.sin(time * 7.25)) * (1 - 0.84 * lunge)
    return { point: hand.localToWorld(palmCentre.clone()), aura, lunge, placeRightHand }
  }
  return { animate, lookAtLens }
}
