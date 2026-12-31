import * as T from 'three'
import { humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import { canyonX, summitY, summitZ } from './cleaners-cliff-set'
import type { prepareCleanersCliff } from './cleaners-cliff'
import type { prepareCleanersReveal } from './cleaners-reveal'
import { reachJoint } from './tour-pose'
import type { Actor, block, gestureHand, Mouths } from './tokyoland'

type Cliff = ReturnType<typeof prepareCleanersCliff>
type Reveal = ReturnType<typeof prepareCleanersReveal>
type Staging = { red: Actor; blue: Actor; block: typeof block; gestureHand: typeof gestureHand }

const fps = 24
const threatCut = 1.24
const groundCut = 5.94
const redCut = 7.08
const pinkCut = 11.46
const blueCut = 17.73
const finalCut = 19.26
const { smoothstep, lerp } = T.MathUtils

type Shot = {
  at: T.Vector3Tuple
  aim: T.Vector3Tuple
  drift: T.Vector3Tuple
  fov: number
}

function cameraView(camera: T.PerspectiveCamera, shot: Shot, progress: number) {
  camera.position.set(
    canyonX + shot.at[0] + shot.drift[0] * progress,
    shot.at[1] + shot.drift[1] * progress,
    shot.at[2] + shot.drift[2] * progress,
  )
  camera.lookAt(canyonX + shot.aim[0], shot.aim[1], shot.aim[2])
  camera.fov = shot.fov
  camera.updateProjectionMatrix()
}

function ridgeThreat(
  camera: T.PerspectiveCamera,
  cliff: Cliff,
  { reveal, cue }: { reveal: Reveal; cue: { time: number; jaw: number } },
) {
  const { time, jaw } = cue
  const reach = smoothstep(time, 1.73, 2.92)
  const salute = smoothstep(time, 4.12, 4.93)
  const { graffino } = cliff
  graffino.body.rotation.set(0.088 * reach, -0.12 + 0.19 * reach, -0.04 * reach)
  graffino.head.rotation.set(
    0.12 - 0.12 * jaw - 0.09 * salute,
    -0.063 + 0.051 * Math.sin(time * 2.08),
    0.02 * reach,
  )
  graffino.arms[0].shoulder.rotation.set(-0.86 - 0.34 * reach, -0.28 * reach, -0.48)
  graffino.arms[1].shoulder.rotation.set(-0.55 - 0.41 * salute, 0.1, 0.45 + 0.22 * salute)
  graffino.arms[0].elbow.rotation.x = -0.35 - 0.19 * salute
  graffino.arms[1].elbow.rotation.x = -0.5 - 0.37 * salute
  reveal.drawJaw(jaw)
  cameraView(
    camera,
    {
      at: [0.03, summitY + 1.3, summitZ + 4.64],
      aim: [0.12, summitY + 1.72, summitZ + 0.14],
      drift: [0.17, -0.06, -0.46],
      fov: 44,
    },
    smoothstep(time, threatCut, groundCut),
  )
}

function redAdvances(stage: Staging, time: number, jaw: number) {
  const resolve = smoothstep(time, groundCut, 7.47)
  const upward = smoothstep(time, 7.22, 8.44) * (1 - smoothstep(time, 10.77, 11.68))
  const { red, block, gestureHand } = stage
  block(red, {
    time: 100 + time,
    at: [canyonX + 0.53 + 0.15 * resolve, -0.13 - 0.63 * resolve],
    turn: Math.PI - 0.28 * upward,
    gesture: 0.42 * resolve + 0.19 * upward,
    jaw,
    stride: 0.68 * (1 - smoothstep(time, 6.78, 7.53)),
    mood: 'challenge',
  })
  red.cast.rig.head.rotation.x -= 0.39 * resolve
  red.cast.rig.head.rotation.y -= 0.12 * upward
  gestureHand(red, 1, {
    target: [canyonX + 0.25, 1.96, -0.95],
    weight: 0.9 * upward,
    fingers: 'point',
  })
}

function redCamera(
  camera: T.PerspectiveCamera,
  stage: Staging,
  { time, jaw }: { time: number; jaw: number },
) {
  redAdvances(stage, time, jaw)
  if (time < redCut) {
    cameraView(
      camera,
      {
        at: [0.95, 1.62, 4.22],
        aim: [0.27, 1.28, -0.36],
        drift: [-0.14, -0.18, -0.35],
        fov: 45,
      },
      smoothstep(time, groundCut, redCut),
    )
  } else {
    cameraView(
      camera,
      {
        at: [0.13, 1.39, -2.83],
        aim: [0.63, 1.61, -0.54],
        drift: [0.17, -0.025, 0.24],
        fov: 44,
      },
      smoothstep(time, redCut, pinkCut),
    )
  }
}

function spellSurface(head: T.Object3D) {
  const eyes: T.Object3D[] = []
  const lids: { node: T.Object3D; rest: number }[] = []
  const pigment: T.Mesh[] = []
  head.traverse((node) => {
    if (/^(face-eye|eye-pupil|eye-sclera|clash-iris|clash-pupil)/.test(node.name)) eyes.push(node)
    if (/^face-eye-(left|right)$/.test(node.name)) lids.push({ node, rest: node.scale.y })
    if (
      node instanceof T.Mesh &&
      /^(oeil-sous-emprise|spirale-d-emprise|maquillage-souillé|virgule de maquillage)$/.test(
        node.name,
      )
    ) {
      if (Array.isArray(node.material)) return
      node.material = node.material.clone()
      pigment.push(node)
    }
  })
  return (cleared: number, time: number) => {
    for (const eye of eyes) eye.visible = cleared >= 0.57
    const blink =
      Math.exp(-(((time - 17.12) / 0.064) ** 2)) + 0.82 * Math.exp(-(((time - 19.5) / 0.061) ** 2))
    for (const { node, rest } of lids) node.scale.y = rest * (1 - 0.93 * blink)
    for (const mesh of pigment) {
      const material = mesh.material as T.Material
      const fading = cleared > 0 && cleared < 1
      if (material.transparent !== fading) {
        material.transparent = fading
        material.depthWrite = !fading
        material.needsUpdate = true
      }
      material.opacity = 1 - cleared
      mesh.visible = cleared < 0.995
    }
  }
}

function pinkActing(
  cast: Reveal['cast'],
  cue: { time: number; wiped: number; freeArm: ReturnType<typeof reachJoint> },
) {
  const { time, wiped, freeArm } = cue
  const hesitate = smoothstep(time, 12.02, 13.41)
  const handUp = smoothstep(time, 14.71, 15.92) * (1 - smoothstep(time, 16.81, 17.53))
  const { pink, head, arm, light } = cast
  head.rotation.x += 0.16 * hesitate - 0.18 * wiped
  head.rotation.z += 0.1 * hesitate - 0.105 * wiped
  head.rotation.y -= 0.16 * handUp
  pink.rotation.x += 0.09 * hesitate - 0.15 * wiped
  arm.aim(
    new T.Vector3(canyonX + 2.27 - 0.04 * wiped, summitY + 1.9 - 0.94 * hesitate, summitZ + 0.24),
    new T.Vector3(canyonX + 2.42, summitY + 1.38, summitZ + 0.06),
  )
  const cheek = head.localToWorld(new T.Vector3(-0.12 + 0.05 * wiped, -0.025 - 0.086 * wiped, 0.23))
  const handRest = new T.Vector3(canyonX + 1.58, summitY + 0.87, summitZ + 0.15)
  freeArm.aim(
    handRest.lerp(cheek, handUp),
    new T.Vector3(canyonX + 1.31, summitY + 1.12, summitZ + 0.31),
  )
  humanHandRig(freeArm.end)?.pose('relaxed', 0.94)
  light.intensity *= 1 - 0.9 * wiped
}

function pinkCamera(camera: T.PerspectiveCamera, cast: Reveal['cast'], time: number) {
  const p = smoothstep(time, pinkCut, 17.08)
  const face = cast.head.getWorldPosition(new T.Vector3())
  camera.position.set(
    face.x + lerp(0.39, 0.29, p),
    face.y + lerp(0.09, 0.018, p),
    face.z + lerp(1.42, 0.94, p),
  )
  camera.lookAt(face.x - 0.055, face.y - 0.099, face.z + 0.08)
  camera.fov = 34
  camera.updateProjectionMatrix()
}

function blueReaction(
  camera: T.PerspectiveCamera,
  stage: Staging,
  { time, jaw }: { time: number; jaw: number },
) {
  const { blue, block, gestureHand } = stage
  const joy = smoothstep(time, blueCut, 18.21)
  block(blue, {
    time: 100 + time,
    at: [canyonX + 3.09, 0.83],
    turn: Math.PI + 0.34 - 0.49 * joy,
    gesture: 0.67 * joy,
    jaw,
    mood: 'friendly',
  })
  blue.cast.rig.head.rotation.x -= 0.32
  gestureHand(blue, 0, {
    target: [canyonX + 3.31, 1.58, 0.34],
    weight: 0.79 * joy,
    fingers: 'point',
  })
  cameraView(
    camera,
    {
      at: [4.57, 1.42, -0.87],
      aim: [2.85, 1.32, 0.76],
      drift: [-0.17, 0.01, 0.07],
      fov: 41,
    },
    joy,
  )
}

export function prepareCleanersReturn(
  camera: T.PerspectiveCamera,
  cliff: Cliff,
  { reveal, stage }: { reveal: Reveal; stage: Staging },
) {
  const freeArm = reachJoint(reveal.cast.pink, 'arm', 'left')
  const fadeSpell = spellSurface(reveal.cast.head)
  return (frame: number, mouths: Mouths) => {
    const time = frame / fps
    reveal.update(20 * fps - 1, {})
    const wiped = smoothstep(time, 16.11, 16.99)
    fadeSpell(wiped, time)
    if (time < threatCut) return
    if (time < groundCut)
      ridgeThreat(camera, cliff, { reveal, cue: { time, jaw: mouths.graffino?.[frame] ?? 0 } })
    else if (time < pinkCut) redCamera(camera, stage, { time, jaw: mouths.red?.[frame] ?? 0 })
    else {
      pinkActing(reveal.cast, { time, wiped, freeArm })
      if (time >= blueCut && time < finalCut)
        blueReaction(camera, stage, { time, jaw: mouths.blue?.[frame] ?? 0 })
      else pinkCamera(camera, reveal.cast, time)
    }
  }
}
