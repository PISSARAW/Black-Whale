import * as T from 'three'
import { ease, v } from './tour-v4-rig'
import { rooftop } from './tour-v5-squad'
import { humanHandRig, smoothHumanHand } from '@black-whale/scene-kit/tour/humanHandRig'
import { bottleWorker, skip, sweepLane, worker } from './tour-v6-cleanup'

const handover = v(-0.15, 1.02, 0.96)
const releaseAt = 2.27
const exchangeAt = 1.53
const pickupAt = 0.49
const pickup = v(-0.48, 0.453, 0.84)
const receivingWrist = v(0.113, -0.003, 0.064)

function markedDebris(closeup: boolean) {
  const prop = new T.Group()
  const thickness = closeup ? 0.077 : 0.105
  const depth = closeup ? 0.112 : 0.157
  const shell = new T.Mesh(
    new T.BoxGeometry(0.235, thickness, depth),
    new T.MeshStandardMaterial({ color: 0x645158, roughness: 0.67, metalness: 0.34 }),
  )
  const markings = new T.MeshStandardMaterial({
    color: 0xffc073,
    emissive: 0xbd430b,
    emissiveIntensity: 0.18,
    roughness: 0.51,
  })
  prop.add(shell)
  for (const x of [-0.059, 0.057]) {
    const stripe = new T.Mesh(new T.BoxGeometry(0.031, thickness + 0.002, depth + 0.003), markings)
    stripe.position.x = x
    stripe.rotation.z = -0.2
    prop.add(stripe)
  }
  return prop
}

function placedBin(scene: T.Scene) {
  const bin = skip(scene)
  bin.position.set(0.32, 0.68, 1.48)
  // Lower front opening leaves the drop and the interior visible from the dolly.
  for (const child of bin.children) {
    if (child.position.z > 0.18 && child instanceof T.Mesh) {
      child.scale.y *= 0.61
      child.position.y -= 0.049
    }
  }
  const stand = new T.Mesh(
    new T.BoxGeometry(0.85, 0.084, 0.56),
    new T.MeshStandardMaterial({ color: 0x4b5567, roughness: 0.65, metalness: 0.31 }),
  )
  stand.position.set(bin.position.x, 0.478, bin.position.z)
  const posts = new T.MeshStandardMaterial({ color: 0x616d77, roughness: 0.51 })
  for (const x of [-0.29, 0.29])
    for (const z of [-0.16, 0.16]) {
      const leg = new T.Mesh(new T.CylinderGeometry(0.026, 0.033, 0.44, 9), posts)
      leg.position.set(bin.position.x + x, 0.231, bin.position.z + z)
      scene.add(leg)
    }
  scene.add(stand)
  const above = bin.localToWorld(v(0.022, 0.214, 0.005))
  const inside = bin.localToWorld(v(0.024, -0.034, 0.025))
  return { bin, above, inside }
}

function greenPicks(scene: T.Scene, closeup: boolean) {
  const green = worker(scene, 'green', [-0.88, 0.35, 0.18])
  const hand = green.arms[1].hand
  if (closeup) smoothHumanHand(T, hand)
  const palm = new T.Vector3()
  return (time: number) => {
    const dip = ease(time, 0.0, 0.45) * (1 - ease(time, 0.62, 1.15))
    const turn = ease(time, 0.7, 1.27)
    const release = closeup ? ease(time, 1.65, 1.96) : ease(time, exchangeAt, 2.07)
    green.body.rest()
    green.actor.position.y -= 0.175 * dip
    green.actor.position.x += 0.085 * dip + 0.18 * turn
    green.actor.position.z += 0.106 * dip + 0.04 * turn
    green.actor.rotation.set(
      0.075 + 0.31 * dip - 0.04 * turn,
      0.18 + 0.25 * turn,
      0.046 * dip,
      'YXZ',
    )
    green.body.settle([
      v(-0.07 * dip + 0.09 * turn, 0.044 * Math.sin(turn * Math.PI), -0.06),
      v(0.076 + 0.133 * turn, 0.065 * Math.sin(turn * Math.PI), 0.12),
    ])
    green.head.rotation.set(0.39 * dip, 0.19 + 0.2 * turn, -0.028)
    green.shadow.position.set(green.actor.position.x, 0.004, green.actor.position.z + 0.12)
    green.swing[0].pose(-0.15 - 0.25 * dip, 0.33 + 0.35 * dip, 0.21)
    const down = ease(time, 0.02, pickupAt)
    const up = ease(time, 0.55, 1.26)
    const address = v(-0.58, 0.9, 0.7).lerp(pickup.clone().add(v(-0.1, 0.023, 0.014)), down)
    address.lerp(
      handover.clone().add(closeup ? v(-0.14, -0.035, 0.074) : v(-0.095, 0.02, 0.012)),
      up,
    )
    address.lerp(closeup ? v(-0.51, 0.86, 0.64) : v(-0.43, 0.79, 0.66), release)
    green.arms[1].aim(address)
    const open = closeup ? ease(time, 1.56, 1.7) : ease(time, 1.46, 1.67)
    const close = ease(time, 0.42, 0.59) * (1 - open)
    humanHandRig(hand)?.pose('fist', 0.77 * close)
    return hand.localToWorld(palm.set(0.031, -0.043, 0.029))
  }
}

function faceGrip(hand: T.Object3D) {
  const alongWrist = v(1, 0.07, 0.19).normalize()
  const normal = v(0, 0.21, -1)
  const lateral = alongWrist.clone().cross(normal).normalize()
  const matrix = new T.Matrix4().makeBasis(lateral, alongWrist, lateral.clone().cross(alongWrist))
  const world = new T.Quaternion().setFromRotationMatrix(matrix)
  const parent = new T.Quaternion()
  return (amount: number) => {
    hand.parent!.getWorldQuaternion(parent).invert().multiply(world)
    hand.quaternion.slerp(parent, amount)
  }
}

function yellowReceives(scene: T.Scene, overBin: T.Vector3, closeup: boolean) {
  const yellow = worker(scene, 'yellow', [0.39, 0.49, -0.23])
  const hand = yellow.arms[0].hand
  if (closeup) smoothHumanHand(T, hand)
  const aimGrip = faceGrip(hand)
  const palm = new T.Vector3()
  return ({ time, offer }: { time: number; offer: T.Vector3 }) => {
    const attend = ease(time, 0.67, closeup ? 1.48 : 1.35)
    const step = ease(time, closeup ? 1.76 : 1.56, 2.17)
    const drop = ease(time, releaseAt, 2.68)
    const weight = closeup ? ease(time, exchangeAt, 1.69) * (1 - ease(time, 1.74, 2.02)) : 0
    yellow.body.rest()
    yellow.actor.position.set(
      0.39 - 0.05 * attend + 0.5 * step + 0.045 * weight,
      yellow.actor.position.y - 0.025 * step - 0.032 * weight,
      0.49 + 0.26 * step,
    )
    yellow.actor.rotation.set(
      0.07 + 0.17 * step,
      -0.23 - 0.25 * attend - 0.12 * step,
      -0.047 * attend + 0.044 * step,
      'YXZ',
    )
    yellow.body.settle([
      v(0.41 * step, 0.032 * Math.sin(Math.PI * step), 0.13 * step),
      v(0.62 * step, 0.079 * Math.sin(Math.PI * step), 0.31 * step),
    ])
    yellow.head.rotation.set(0.14 + 0.31 * step, -0.21 * attend + 0.21 * step, 0.036)
    yellow.shadow.position.set(yellow.actor.position.x, 0.004, yellow.actor.position.z + 0.12)
    yellow.swing[1].pose(-0.16 - 0.31 * step, 0.37 + 0.16 * step, 0.2)
    const reach = closeup ? ease(time, 1.05, exchangeAt) : attend
    const target = v(0.21, 0.87, 0.77).lerp(
      offer.clone().add(closeup ? receivingWrist : v(0.104, 0.021, 0.01)),
      reach,
    )
    target.add(v(0.064 * weight, -0.041 * weight, 0.018 * weight))
    target.lerp(overBin.clone().add(closeup ? receivingWrist : v(0.067, 0.089, -0.021)), step)
    target.lerp(v(0.66, 0.79, 1.0), drop)
    yellow.arms[0].aim(target)
    if (closeup) aimGrip(reach * (1 - drop))
    const grip =
      (closeup ? ease(time, 1.37, exchangeAt) : ease(time, 1.3, 1.49)) *
      (1 - ease(time, releaseAt, releaseAt + 0.09))
    humanHandRig(hand)?.pose('fist', (closeup ? 0.61 : 0.75) * grip)
    if (closeup) return hand.getWorldPosition(palm).sub(receivingWrist)
    return hand.localToWorld(palm.set(-0.029, -0.046, 0.029)).add(v(-0.079, 0.003, 0.016))
  }
}

function otherCleaners(scene: T.Scene) {
  const formation = Boolean(scene.userData.v9)
  const pink = bottleWorker(scene, worker(scene, 'pink', [-2.3, -0.4, 0.39]), {
    start: 0.03,
    dist: v(0.53, 0, 0.28),
    shade: 0xde9db7,
  })
  const blue = bottleWorker(
    scene,
    worker(scene, 'blue', formation ? [3.0, -0.63, -0.43] : [-2.96, -1.58, 0.53]),
    {
      start: 0.27,
      dist: formation ? v(0.16, 0, 0.39) : v(0.38, 0, 0.3),
      shade: 0x85cde3,
    },
  )
  const red = sweepLane(
    scene,
    worker(scene, 'red', formation ? [1.27, -0.7, -0.08] : [1.32, -1.54, -0.28]),
    {
      start: 0.18,
      dist: v(0.1, 0, 0.27),
      color: 0xe9c192,
    },
  )
  const orange = sweepLane(
    scene,
    worker(scene, 'orange', formation ? [1.83, 0.01, -0.54] : [1.73, 0.01, -0.54]),
    {
      start: 0.18,
      dist: v(-0.29, 0, 0.43),
      color: 0xebb780,
    },
  )
  const purple = sweepLane(
    scene,
    worker(scene, 'purple', formation ? [2.49, -0.85, -0.68] : [2.68, -0.93, -0.72]),
    {
      start: 0.73,
      dist: v(-0.27, 0, 0.4),
      color: 0xcbbedf,
    },
  )
  return (time: number) => {
    pink.move(time)
    blue.move(time)
    red(time)
    orange(time)
    purple(time)
  }
}

export function relayCleanup(scene: T.Scene, closeup = false) {
  rooftop(scene)
  const junk = markedDebris(closeup)
  const slab = new T.Mesh(
    new T.BoxGeometry(0.48, 0.398, 0.32),
    new T.MeshStandardMaterial({ color: 0x5c5768, roughness: 0.87 }),
  )
  slab.position.set(pickup.x, 0.199, pickup.z)
  slab.rotation.y = -0.22
  const support = placedBin(scene)
  const green = greenPicks(scene, closeup)
  const yellow = yellowReceives(scene, support.above, closeup)
  const others = otherCleaners(scene)
  const grasp = new T.Vector3()
  const falling = new T.Vector3()
  const dust = new T.Mesh(
    new T.TorusGeometry(0.109, 0.007, 6, 24),
    new T.MeshBasicMaterial({ color: 0xffd49f, transparent: true, opacity: 0, depthWrite: false }),
  )
  dust.rotation.x = -Math.PI / 2
  dust.position.copy(support.inside).add(v(0, 0.08, 0))
  scene.add(junk, slab, dust)
  return (_: number, time: number) => {
    others(time)
    const stopped = Math.min(time, releaseAt)
    const offerOffset = v(0.095, 0.045, -0.029).lerp(
      v(0.079, 0.004, 0.017),
      1 - ease(time, 0.55, 1.26),
    )
    grasp
      .copy(green(Math.min(time, exchangeAt)))
      .add(closeup ? offerOffset : v(0.079, 0.004, 0.017))
    const received = yellow({ time: stopped, offer: grasp })
    falling.copy(received)
    green(time)
    if (time > releaseAt) yellow({ time, offer: grasp })
    const lift = ease(time, pickupAt, 0.62)
    const relay = ease(time, closeup ? 1.45 : 1.36, exchangeAt)
    const fall = Math.min(1, Math.max(0, (time - releaseAt) / 0.3))
    junk.position.copy(pickup).lerp(grasp, lift).lerp(falling, relay)
    if (closeup) junk.position.y -= 0.012 * (1 - lift)
    junk.position.lerp(support.inside, fall ** 2)
    junk.rotation.set(
      -0.16 + 0.63 * fall,
      closeup ? 0.1 + 0.44 * fall : 0.15 + 0.39 * relay,
      -0.23 + 0.25 * lift - 0.53 * fall,
    )
    const impact = ease(time, 2.51, 2.58) * (1 - ease(time, 2.64, 2.81))
    dust.material.opacity = impact * 0.54
    dust.scale.setScalar(1 + fall * 0.41)
  }
}

export function relayCamera(camera: T.PerspectiveCamera, phase: number) {
  const t = phase * (68 / 24)
  const approach = ease(t, 0.17, 0.98)
  const settle = ease(t, 1.59, 2.61)
  camera.clearViewOffset()
  camera.position.set(
    -1.04 + 0.84 * approach + 0.77 * settle,
    1.68 + 0.17 * approach + 0.55 * settle,
    4.93 - 1.27 * approach + 0.32 * settle,
  )
  camera.lookAt(
    -0.36 + 0.38 * approach + 0.45 * settle,
    0.87 + 0.26 * approach - 0.17 * settle,
    0.84 + 0.19 * settle,
  )
  camera.fov = 49 - 5 * approach
  camera.updateProjectionMatrix()
}
