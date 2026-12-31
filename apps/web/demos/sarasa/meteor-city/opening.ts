import * as THREE from 'three'
import { buildFounder } from '../../../src/lib/scenery/meteor-city/cast/castModel'
import { foundersKuroro } from '../../../src/lib/scenery/meteor-city/cast/foundersKuroro'
import { foundersUvo } from '../../../src/lib/scenery/meteor-city/cast/foundersUvo'
import { settleOn } from '../../succession-opening/onirique/contact'
import {
  createExpressionFace,
  drawExpressionFace,
} from '@black-whale/scene-kit/tour/expressions/faceRig'
import { EXPRESSION_REST } from '@black-whale/scene-kit/tour/expressions/types'
import { makeDumpSet, tape } from './openingSet'
import {
  childrenCut,
  distantDumpShacks,
  establishDump,
  establishingCamera,
  smokeCut,
  stageEstablishing,
  tapeCut,
} from './openingEstablishing'
import { playReveal, prepareReveal, revealCamera } from './openingReveal'
import {
  confrontationCamera,
  confrontationLanding,
  engineCut,
  panoramaCut,
  playConfrontation,
} from './openingConfrontation'

import { bikeArrivalCamera, playBikeArrival, prepareBikeArrival } from './openingBikeArrival'
import { churchCut, churchWalkCamera, playChurchWalk, prepareChurchWalk } from './openingChurchWalk'
import { playSecondTape, prepareSecondTape, secondTapeCamera } from './openingSecondTape'
import { playRizoleScene, prepareRizoleScene, rizoleCamera, rizoleSceneAt } from './openingRizole'
import { prepareLateSegment } from './openingLateSegments'
import { loadCleanersReel } from './openingRangerBroadcast'
const fps = 24
const params = new URLSearchParams(location.search)
const width = Number(params.get('width') ?? 1280)
const height = (width * 9) / 16
const start = Number(params.get('start'))
const offset = [
  20, 40, 60, 80, 100, 120, 140, 160, 180, 200, 220, 240, 260, 280, 300, 320, 340, 360, 380, 400,
  420, 470, 520, 570, 620, 670, 720, 770, 820, 870, 920, 970,
].includes(start)
  ? start
  : 0
const duration = offset >= 420 ? 50 : 20
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
renderer.setSize(width, height)
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFShadowMap
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.08
renderer.domElement.style.cssText =
  'display:block;width:100%;height:auto;max-height:100vh;object-fit:contain'
document.body.append(renderer.domElement)

const { scene, foil } = makeDumpSet(offset > 0)
const establishing = offset === 0 ? establishDump(scene) : null
if (offset === 40) scene.add(distantDumpShacks())
const reveal = offset && offset < 60 ? prepareReveal(scene) : null
const camera = new THREE.PerspectiveCamera(42, width / height, 0.035, establishing ? 220 : 160)
const cassette = tape()
scene.add(cassette)
const { smoothstep, lerp } = THREE.MathUtils

function actor(id: string) {
  const design = [...foundersUvo, ...foundersKuroro].find((item) => item.id === id)!
  const built = buildFounder(design, 'child')
  const { root, lod } = built.model
  lod.near.traverse((part) => {
    if (part instanceof THREE.Mesh) part.castShadow = true
  })
  scene.add(root)
  return built
}

const franklin = actor('franklin-bordeau')
const sharl = actor('shalnark')
const kuroro = actor('chrollo-lucilfer')
const face = createExpressionFace({
  THREE,
  head: franklin.rig.head,
  skin: franklin.profile.skin,
  mouth: franklin.rig.head.getObjectByName('face-mouth') as THREE.Mesh | undefined,
})
const targetGrip = new THREE.Vector3()
const heldOffset = new THREE.Vector3(0.038, -0.05, 0.035)
const throwStart = new THREE.Vector3(-0.96, 0.31, 0.12)
const dustGeometry = new THREE.BufferGeometry()
const dustPositions = new THREE.Float32BufferAttribute(new Float32Array(24 * 3), 3)
dustGeometry.setAttribute('position', dustPositions)
const dustMaterial = new THREE.PointsMaterial({
  color: 0xc3b89e,
  size: 0.016,
  transparent: true,
  depthWrite: false,
})
const dust = new THREE.Points(dustGeometry, dustMaterial)
dust.frustumCulled = false
dust.visible = false
scene.add(dust)
const throwSpin = new THREE.Quaternion()
const heldRotation = new THREE.Quaternion()
const spinEuler = new THREE.Euler()
const sharlFace = createExpressionFace({
  THREE,
  head: sharl.rig.head,
  skin: sharl.profile.skin,
  mouth: sharl.rig.head.getObjectByName('face-mouth') as THREE.Mesh | undefined,
})
const kuroroFace = createExpressionFace({
  THREE,
  head: kuroro.rig.head,
  skin: kuroro.profile.skin,
  mouth: kuroro.rig.head.getObjectByName('face-mouth') as THREE.Mesh | undefined,
})
type SpeechFrame = [number, number, ...Array<number | undefined>]
let speech: SpeechFrame[] = []

const confrontation =
  offset === 40 && reveal
    ? {
        franklin: { cast: franklin, face },
        sharl: { cast: sharl, face: sharlFace },
        kuroro: { cast: kuroro, face: kuroroFace },
        reveal,
        cassette,
        grip: gripCassette,
      }
    : null

const bikeArrival =
  offset === 60 || offset === 80
    ? prepareBikeArrival({
        scene,
        kuroro: { cast: kuroro, face: kuroroFace },
        cassette,
        grip: gripCassette,
      })
    : null
if (bikeArrival) {
  franklin.model.root.visible = false
  sharl.model.root.visible = false
}

const secondTape = offset === 80 && bikeArrival ? prepareSecondTape(bikeArrival) : null
const churchWalk = secondTape ? prepareChurchWalk() : null
const rizole = offset === 100 ? prepareRizoleScene() : null
const late = prepareLateSegment(offset)

function crouch(rig: typeof franklin.rig, depth: number) {
  for (const [index, leg] of rig.legs.entries()) {
    leg.rotation.x -= depth * (index ? 0.58 : 0.64)
    rig.knees[index].rotation.x += depth * 1.18
    rig.joints?.feet[index].rotation.set(-depth * 0.54, 0, 0)
  }
  rig.torso.rotation.x += depth * 0.37
  rig.figure.rotation.x += depth * 0.075
  rig.head.rotation.x += depth * 0.24
}

function pulse(t: number, marks: readonly [number, number, number, number]) {
  const [start, peak, release, end] = marks
  return smoothstep(t, start, peak) * (1 - smoothstep(t, release, end))
}

function playFranklin(t: number, frame: number) {
  const gather = smoothstep(t, 10.74, 12.21)
  const inspect = smoothstep(t, 12.25, 13.42)
  const blow = smoothstep(t, 12.86, 13.48) * (1 - smoothstep(t, 13.61, 14.19))
  const reply = smoothstep(t, 13.75, 14.5) * (1 - smoothstep(t, 18.39, 19.0))
  const listen = smoothstep(t, 20.05, 21.05) * (1 - smoothstep(t, 25.4, 27.1))
  const react = smoothstep(t, 31.67, 32.28)
  const flinch = pulse(t, [32.65, 32.78, 32.82, 33.12])
  const shield = smoothstep(t, 32.72, 33.24)
  const brace = smoothstep(t, 33.0, 33.58)
  const place = pulse(t, [32.97, 33.24, 33.29, 33.58])
  const search = (0.62 + 0.29 * Math.sin(t * 0.96)) * (1 - gather)
  franklin.model.root.position.set(0.2 - 0.3 * brace, 0, -0.28 + 0.14 * brace)
  franklin.model.root.rotation.y = lerp(-0.49, -0.11, inspect) - 0.16 * listen - 0.47 * shield
  franklin.model.animate(t, 'idle', {
    motion(rig) {
      crouch(rig, search + 0.34 * flinch + 0.39 * brace)
      rig.legs[0].rotation.z += 0.36 * place - 0.15 * brace
      rig.knees[0].rotation.x += 0.28 * place
      rig.torso.rotation.z += -0.13 * flinch + 0.12 * brace
      rig.arms[0].rotation.set(
        lerp(-0.37 - search * 0.47, -1.02, gather) +
          0.64 * inspect +
          0.37 * smoothstep(t, 23.8, 26.0) -
          0.58 * shield -
          0.23 * flinch,
        -0.1,
        -0.27 * gather + 0.38 * inspect + 0.24 * blow + 0.54 * shield,
      )
      franklin.model.joints.elbows[0].rotation.x =
        lerp(-0.21, -1.12, gather) - 0.45 * inspect - 0.26 * blow - 0.4 * shield
      rig.arms[1].rotation.x -= 0.2 + 0.22 * Math.sin(t * 1.5) * (1 - gather) + 0.66 * shield
      rig.arms[1].rotation.z += 0.5 * brace
      franklin.model.joints.elbows[1].rotation.x -= 0.69 * shield
      rig.head.rotation.x +=
        0.4 * inspect - 0.42 * reply - 0.33 * listen + 0.15 * react - 0.68 * shield
      rig.head.rotation.y -= 0.14 * blow + 0.19 * reply + 0.44 * listen + 0.53 * shield
    },
  })
  settleOn(franklin.model.root, franklin.model.joints.feet)
  const blink = Math.max(0, 1 - Math.abs(t - 16.91) / 0.13)
  drawExpressionFace(
    face,
    {
      ...EXPRESSION_REST,
      eye: 0.94 - 0.82 * blink + 0.2 * flinch - 0.19 * brace,
      gazeY: -0.48 * inspect + 0.46 * reply + 0.66 * shield,
      brow: 0.44 * shield,
      mouthPress: 0.62 * shield,
      jaw: (speech[frame]?.[0] ?? 0) + blow * 0.14,
      mouthWidth: -0.28 * blow,
      smile: 0.19 * reply,
    },
    t,
  )
}

function playOthers(t: number, frame: number) {
  const notice = smoothstep(t, 11.92, 12.62)
  const curiosity = smoothstep(t, 17.5, 19.67)
  const story = smoothstep(t, 20.42, 21.32) * (1 - smoothstep(t, 23.76, 25.11))
  const react = smoothstep(t, 31.72, 32.17)
  const ridge = smoothstep(t, 32.55, 33.12)
  const recoil = pulse(t, [32.57, 32.71, 32.88, 33.38])
  const retreat = smoothstep(t, 32.74, 33.37)
  const shuffle = pulse(t, [32.75, 32.95, 33.08, 33.37])
  sharl.model.root.position.set(
    -0.64 + curiosity * 0.11 + 0.14 * retreat,
    0,
    -0.42 - 0.38 * retreat,
  )
  sharl.model.root.rotation.y = 0.42 + 0.29 * curiosity - 0.56 * ridge
  sharl.model.animate(t, 'idle', {
    motion(rig) {
      const toss = smoothstep(t, 11.04, 11.63) * (1 - smoothstep(t, 11.84, 12.46))
      crouch(rig, (0.86 + 0.1 * Math.sin(t * 1.17)) * (1 - notice))
      crouch(rig, 0.7 * recoil + 0.24 * retreat)
      rig.legs[1].rotation.x += 0.54 * shuffle
      rig.knees[1].rotation.x += 0.61 * shuffle
      rig.figure.rotation.z -= 0.15 * recoil
      rig.arms[0].rotation.x -= 0.96 * recoil + 0.21 * retreat
      rig.arms[0].rotation.z -= 0.49 * recoil
      sharl.model.joints.elbows[0].rotation.x -= 0.81 * recoil
      rig.arms[1].rotation.x = -0.42 - 1.17 * toss - 1.05 * recoil
      sharl.model.joints.elbows[1].rotation.x = -0.63 + 0.47 * toss - 0.46 * recoil
      rig.torso.rotation.y += 0.19 * curiosity + 0.17 * story - 0.16 * ridge
      rig.arms[1].rotation.x -= (0.5 + 0.1 * Math.sin(t * 5.2)) * story
      sharl.model.joints.elbows[1].rotation.x -= 0.35 * story
      rig.head.rotation.y += 0.26 * notice - 0.15 * react - 0.62 * ridge
      rig.head.rotation.x += 0.15 * curiosity + 0.27 * react - 0.81 * ridge
    },
  })
  settleOn(sharl.model.root, sharl.model.joints.feet)
  drawExpressionFace(
    sharlFace,
    {
      ...EXPRESSION_REST,
      eye: 0.94 + 0.17 * ridge + 0.22 * recoil,
      lift: 0.015 * recoil,
      smile: 0.22 * story,
      gaze: 0.27 * curiosity - 0.63 * ridge,
      gazeY: 0.45 * ridge,
      jaw: (speech[frame]?.[1] ?? 0) + 0.28 * recoil,
    },
    t,
  )

  const look = smoothstep(t, 18.89, 19.9)
  const scan = smoothstep(t, 23.8, 25.4) * (1 - smoothstep(t, 26.2, 26.87))
  const warn = smoothstep(t, 26.2, 26.96) * (1 - smoothstep(t, 28.7, 29.68))
  const turn = smoothstep(t, 32.83, 33.42)
  const glance = pulse(t, [33.33, 33.62, 33.76, 34.21])
  const step = pulse(t, [33.04, 33.23, 33.4, 33.72])
  kuroro.model.root.position.set(1.05 + 0.13 * turn, 0, -0.47 + 0.2 * turn)
  kuroro.model.root.rotation.y = -0.54 - 0.29 * turn
  kuroro.model.animate(t, 'idle', {
    motion(rig) {
      crouch(rig, (0.65 + 0.16 * Math.sin(t * 1.18 + 1.8)) * (1 - notice))
      rig.arms[1].rotation.x -= (0.55 + 0.18 * Math.sin(t * 1.72)) * (1 - notice)
      rig.legs[0].rotation.x -= 0.55 * step
      rig.knees[0].rotation.x += 0.58 * step
      rig.torso.rotation.x += 0.21 * turn
      rig.torso.rotation.y -= 0.24 * turn
      rig.arms[0].rotation.x -= 0.61 * step + 0.28 * turn
      kuroro.model.joints.elbows[0].rotation.x -= 0.54 * step
      rig.head.rotation.y +=
        -0.16 + 0.7 * look + 0.52 * scan - 0.98 * warn - 0.71 * turn + 0.5 * glance
      rig.head.rotation.x += -0.21 * look + 0.38 * react - 0.58 * turn + 0.44 * glance
    },
  })
  settleOn(kuroro.model.root, kuroro.model.joints.feet)
  if (offset)
    drawExpressionFace(
      kuroroFace,
      {
        ...EXPRESSION_REST,
        eye: 0.94 + 0.18 * turn,
        gaze: -0.3 * warn - 0.31 * turn + 0.57 * glance,
        gazeY: -0.18 * react + 0.35 * ridge,
        brow: 0.26 * warn + 0.28 * ridge,
        jaw: speech[frame]?.[2] ?? 0,
      },
      t,
    )
}

function holdCassette(palm: THREE.Object3D) {
  palm.localToWorld(targetGrip.copy(heldOffset))
  palm.getWorldQuaternion(heldRotation)
  heldRotation.multiply(throwSpin.setFromEuler(spinEuler.set(-0.4, -0.31, 0.54)))
}

function gripCassette(palm: THREE.Object3D) {
  holdCassette(palm)
  cassette.position.copy(targetGrip)
  cassette.quaternion.copy(heldRotation)
}

function placeCassette(t: number) {
  holdCassette(franklin.model.joints.hands[0])
  const flight = THREE.MathUtils.clamp((t - 11.55) / 0.76, 0, 1)
  cassette.position.lerpVectors(throwStart, targetGrip, flight)
  cassette.position.y += 0.43 * Math.sin(Math.PI * flight)
  cassette.quaternion.copy(heldRotation)
  if (flight < 1) {
    cassette.rotateY((1 - flight) * 4.9)
    cassette.rotateZ((1 - flight) * 5.3)
  }
}

function raiseDust(t: number, impact?: THREE.Vector3) {
  const elapsed = t - (impact ? confrontationLanding : 13.3)
  const pulse = smoothstep(elapsed, 0, impact ? 0.08 : 0.18) * (1 - smoothstep(elapsed, 0.19, 0.89))
  dust.visible = pulse > 0
  if (!dust.visible) return
  const spread = smoothstep(elapsed, 0, 0.89)
  const origin = impact ?? cassette.position
  dustMaterial.opacity = pulse * (impact ? 0.64 : 0.42)
  for (let index = 0; index < dustPositions.count; index++) {
    const angle = index * 2.4
    const radius = spread * (0.045 + ((impact ? 0.67 : 0.16) * ((index * 13) % 17)) / 17)
    dustPositions.setXYZ(
      index,
      origin.x - spread * 0.38 + radius * Math.cos(angle),
      impact ? 0.04 + pulse * radius * 0.5 : origin.y + 0.029 + radius * Math.sin(angle),
      origin.z + spread * 0.2 + radius * (impact ? Math.sin(angle) : 0.32),
    )
  }
  dustPositions.needsUpdate = true
}

function dialogueCamera(camera: THREE.PerspectiveCamera, t: number) {
  if (t < 21.44 || !offset) {
    camera.position.set(0.31, 1.27, 3.34)
    camera.lookAt(0.18, 1.27, -0.29)
    return 50
  }
  if (t < 25.45) {
    const pull = smoothstep(t, 21.44, 25.45)
    camera.position.set(0.52 - pull * 0.1, 1.31 + pull * 0.08, 1.89 - pull * 0.19)
    camera.lookAt(-0.52, 1.38, -0.42)
    return 66
  }
  const pressure = smoothstep(t, 25.45, 29.83)
  camera.position.set(0.52 - pressure * 0.19, 1.27 + pressure * 0.11, 1.72 - pressure * 0.2)
  camera.lookAt(1.03, 1.35 + pressure * 0.06, -0.44)
  return 69
}

function frameCamera(t: number) {
  let lens = 24
  if (late) {
    lens = late.camera(camera, t)
  } else if (rizole) {
    lens = rizoleCamera(camera, rizole, t)
  } else if (secondTape && churchWalk) {
    lens =
      t >= churchCut
        ? churchWalkCamera(camera, churchWalk, t)
        : secondTapeCamera(camera, secondTape, t)
  } else if (bikeArrival) {
    lens = bikeArrivalCamera(camera, bikeArrival, t)
  } else if (confrontation) {
    lens = confrontationCamera(camera, confrontation, t)
  } else if (establishing && t < childrenCut) {
    lens = establishingCamera(camera, t)
  } else if (establishing && t < 19) {
    const rail = smoothstep(t, childrenCut, 16.7)
    lens = lerp(34, 38, rail)
    camera.position.set(lerp(-1.48, -0.26, rail), lerp(1.09, 1.26, rail), lerp(2.93, 2.53, rail))
    camera.lookAt(lerp(-0.12, 0.36, rail), lerp(0.96, 1.25, rail), lerp(0.26, -0.38, rail))
  } else if (t >= 29.83 && reveal) {
    lens = revealCamera(camera, t, reveal)
  } else {
    lens = dialogueCamera(camera, t)
  }
  camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(20.25 / (2 * lens)))
  camera.updateProjectionMatrix()
}

function render(frame: number) {
  const t = offset + frame / fps
  if (establishing) {
    stageEstablishing(establishing, t)
    for (const { model } of [franklin, sharl, kuroro]) model.root.visible = t >= childrenCut
    cassette.visible = t >= childrenCut
  }
  if (late) {
    late.play(t, speech[frame] ?? [])
  } else if (rizole) {
    playRizoleScene(rizole, t, speech[frame] ?? [])
  } else if (secondTape && churchWalk) {
    if (t >= churchCut) playChurchWalk(churchWalk, t)
    else playSecondTape(secondTape, t, speech[frame]?.[2] ?? 0)
  } else if (bikeArrival) {
    playBikeArrival(bikeArrival, t, speech[frame] ?? [])
  } else if (confrontation) {
    playConfrontation(confrontation, t, speech[frame] ?? [])
    raiseDust(t, confrontation.reveal.actor.model.root.position)
  } else {
    playFranklin(t, frame)
    playOthers(t, frame)
    placeCassette(t)
    raiseDust(t)
    if (reveal) playReveal(reveal, t, speech[frame]?.[3] ?? 0)
  }
  foil.rotation.x = -0.14 + 0.09 * Math.sin(t * 4.2) + 0.06 * Math.sin(t * 7.7)
  frameCamera(t)
  if (scene.fog instanceof THREE.FogExp2) {
    const landscapeFog = confrontation && t >= panoramaCut && t < engineCut ? 0.016 : 0.028
    scene.fog.density = establishing
      ? lerp(0.0075, 0.028, smoothstep(t, 3.6, smokeCut))
      : landscapeFog
  }
  late?.feed?.(renderer, t)
  renderer.render(sceneAt(t), camera)
}

function sceneAt(t: number) {
  if (establishing && t >= tapeCut && t < childrenCut) return establishing.insert
  if (late) return late.scene(t)
  if (rizole) return rizoleSceneAt(rizole, t)
  if (churchWalk && t >= churchCut) return churchWalk.scene
  return scene
}

Object.assign(window, {
  tour395: {
    fps,
    duration,
    cleanersAtlas: loadCleanersReel,
    mouth(values: SpeechFrame[]) {
      speech = values
    },
    jpeg(frame: number) {
      render(frame)
      return renderer.domElement.toDataURL('image/jpeg', 0.93).split(',')[1]
    },
  },
})

render(0)
