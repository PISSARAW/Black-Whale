import * as THREE from 'three'
import { settleOn } from '../../succession-opening/onirique/contact'
import { accent, pacePaku } from './openingInvitationMotion'
import {
  forestJourneyCamera,
  playForestJourney,
  prepareForestJourney,
} from './openingForestJourney'
import { express, reach, stillFeet } from './openingScreeningDay'
import { box } from './openingSet'
import { makeTroupe } from './openingTroupeBeginnings'
import { portrait } from './openingTroupeBeginningsCamera'
import { buildSearchForest } from '../../../src/lib/scenery/meteor-city/searchForest'

type Voice = readonly (number | undefined)[]
const { smoothstep } = THREE.MathUtils
const forestCut = 29.15
const treeAt = new THREE.Vector3(-0.74, 3.94, -13.42)
const noteAt = new THREE.Vector3(-4.46, 1.52, -12.24)
const marks = {
  kuroro: [0.16, -9.6],
  uvo: [0.96, -8.67],
  paku: [-0.88, -7.24],
  sheera: [-1.4, -7.26],
  phinks: [0.87, -7.09],
  feitan: [0.17, -6.73],
  franklin: [-0.48, -5.39],
  nobunaga: [1.71, -5.93],
  sharl: [0.76, -6.05],
  machi: [-1.95, -6.31],
} as const

const steps: Partial<Record<keyof typeof marks, Parameters<typeof pacePaku>[2]['route']>> = {
  kuroro: {
    keys: [
      [41.02, 0.16, -9.6, 0, 0],
      [42.1, -0.21, -10.21, -0.47, -0.72],
      [43.26, -0.77, -11.1, 0, 0],
    ],
    contacts: [41.03, 41.39, 41.77, 42.12, 42.48, 42.84, 43.2],
    rush: [90, 91, 92, 93],
    heading: [-2.89, Math.PI],
  },
  uvo: {
    keys: [
      [44.12, 0.96, -8.67, 0, 0],
      [45.25, -1.32, -10.42, -2.22, -1.39],
      [46.58, -3.58, -11.64, 0, 0],
    ],
    contacts: [44.13, 44.51, 44.91, 45.31, 45.7, 46.1, 46.51],
    rush: [44.16, 44.6, 45.87, 46.57],
    heading: [-2.79, -2.37],
  },
}

function hangingBag() {
  const prop = new THREE.Group()
  const profile = [
    [0, -0.55],
    [0.17, -0.53],
    [0.25, -0.44],
    [0.265, -0.32],
    [0.224, -0.19],
    [0.15, -0.065],
    [0.066, 0.018],
    [0.051, 0.1],
    [0.095, 0.18],
    [0.105, 0.237],
    [0, 0.246],
  ]
  const material = new THREE.MeshStandardMaterial({ color: 0x222522, roughness: 0.88 })
  const geometry = new THREE.LatheGeometry(
    profile.map(([r, y]) => new THREE.Vector2(r, y)),
    32,
  )
  const verts = geometry.getAttribute('position')
  for (let index = 0; index < verts.count; index++) {
    const x = verts.getX(index),
      y = verts.getY(index),
      z = verts.getZ(index)
    const multiplier = 1 + 0.095 * Math.sin(Math.atan2(z, x) * 9 + y * 17)
    verts.setXYZ(index, x * multiplier, y, z * multiplier)
  }
  geometry.computeVertexNormals()
  const body = new THREE.Mesh(geometry, material)
  body.scale.z = 0.78
  const rope = new THREE.Mesh(
    new THREE.CylinderGeometry(0.01, 0.013, 0.72, 10),
    new THREE.MeshStandardMaterial({ color: 0x746550, roughness: 1 }),
  )
  rope.position.y = 0.445
  const knot = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.012, 8, 24), rope.material)
  knot.rotation.x = Math.PI / 2
  knot.position.y = 0.077
  prop.add(body, knot, rope)
  prop.position.copy(treeAt).add(new THREE.Vector3(0, -0.82, 0))
  return prop
}

function paperOnTree() {
  const note = new THREE.Group()
  note.position.copy(noteAt)
  note.rotation.set(0.14, 0.21, -0.11)
  note.add(box([0.245, 0.32, 0.009], [0, 0, 0], 0xc3b49b))
  for (let row = 0; row < 7; row++) {
    for (let chunk = 0; chunk < 4; chunk++) {
      const rowLine = box(
        [0.02 + 0.015 * Math.sin((row + 1) * (chunk + 1)) + 0.014, 0.004, 0.002],
        [-0.076 + 0.047 * chunk, 0.116 - row * 0.036, 0.005],
        0x65594f,
      )
      rowLine.rotation.z = Math.sin(row + chunk * 1.89) * 0.19
      note.add(rowLine)
    }
  }
  note.add(box([0.017, 0.045, 0.032], [0.027, 0.125, 0.009], 0x463d34))
  return note
}

function prepareRain() {
  const vertices = new THREE.Float32BufferAttribute(new Float32Array(1500 * 6), 3)
  const geometry = new THREE.BufferGeometry().setAttribute('position', vertices)
  const material = new THREE.LineBasicMaterial({
    color: 0xc4d8d1,
    transparent: true,
    opacity: 0.46,
    depthWrite: false,
  })
  const lines = new THREE.LineSegments(geometry, material)
  lines.frustumCulled = false
  return { lines, vertices }
}

export function rainAt({ lines, vertices }: ReturnType<typeof prepareRain>, t: number) {
  lines.visible = t >= 28.84
  if (!lines.visible) return
  const count = vertices.count / 2
  const delta = t - 28.84
  const fraction = (value: number) => value - Math.floor(value)
  for (let i = 0; i < count; i++) {
    const life = fraction(i * 0.438634 - delta * (1.32 + fraction(i * 0.58122) * 0.79))
    const x = 26 * (fraction(i * 0.618034) - 0.5) + 0.43 * life
    const y = 0.1 + 6.42 * life
    const z = 26 * fraction(i * 0.77392) - 21
    vertices.setXYZ(i * 2, x, y, z)
    vertices.setXYZ(i * 2 + 1, x + 0.036, y + 0.24 + fraction(i * 0.4422) * 0.22, z - 0.023)
  }
  vertices.needsUpdate = true
}

function prepareTearTracks(actor: ReturnType<typeof makeTroupe>['kuroro']) {
  const { head } = actor.cast.rig
  const material = new THREE.MeshBasicMaterial({
    color: 0x8cacab,
    transparent: true,
    opacity: 0.73,
  })
  return actor.face.eyes.map(({ node, side }) => {
    const eye = head.worldToLocal(node.getWorldPosition(new THREE.Vector3()))
    const origin = eye.clone().add(new THREE.Vector3(0.012 * side, -0.043, 0.019))
    const path = new THREE.CatmullRomCurve3([
      origin,
      origin.clone().add(new THREE.Vector3(0.003 * side, -0.042, 0.01)),
      origin.clone().add(new THREE.Vector3(0.012 * side, -0.085, -0.003)),
      origin.clone().add(new THREE.Vector3(0.008 * side, -0.12, -0.019)),
    ])
    const trace = new THREE.Mesh(new THREE.TubeGeometry(path, 16, 0.0031, 5, false), material)
    trace.visible = false
    head.add(trace)
    return trace
  })
}

export function prepareClearing() {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x646e6a)
  scene.fog = new THREE.FogExp2(0x788782, 0.075)
  const forest = buildSearchForest()
  const grove = makeTroupe(scene)
  const tears = prepareTearTracks(grove.kuroro)
  const bag = hangingBag()
  const note = paperOnTree()
  const rain = prepareRain()
  const sky = new THREE.HemisphereLight(0xc9d9d4, 0x4c4947, 1.54)
  const key = new THREE.DirectionalLight(0xcddad1, 0.84)
  key.position.set(6.6, 9.1, 2.4)
  scene.add(forest, bag, note, rain.lines, sky, key)
  return { scene, grove, bag, note, rain, sky, key, tears }
}
type Clearing = ReturnType<typeof prepareClearing>

function playWoodSearch({ grove, bag, note, rain, sky, tears }: Clearing, t: number, voice: Voice) {
  const searching = t < 18
  bag.visible = t >= 33.35
  note.visible = t >= 34.52
  bag.rotation.z = 0.052 * Math.sin(t * 2.43) + 0.024 * Math.sin(t * 3.79)
  sky.intensity = searching ? 1.86 : 1.51
  rainAt(rain, t)
  const shock = smoothstep(t, 30.72, 33.12)
  const decision = smoothstep(t, 41.0, 42.64)
  const wet = smoothstep(t, 31.62, 33.25)
  tears.forEach((trace) => {
    trace.visible = wet > 0.02
    trace.material.opacity = wet * 0.73
  })
  const ids = Object.keys(marks) as Array<keyof typeof marks>
  grove.salassa.cast.model.root.visible = false
  for (const [index, id] of ids.entries()) {
    const actor = grove[id]
    const { cast } = actor
    const { model, rig } = cast
    const [x, z] = marks[id]
    model.root.visible =
      !searching || ['franklin', 'sheera', 'machi', 'nobunaga', 'feitan'].includes(id)
    const franklin = id === 'franklin'
    const kuroro = id === 'kuroro'
    const uvo = id === 'uvo'
    const turn = uvo ? smoothstep(t, 44.37, 45.57) : 0
    const yaw = searching
      ? Math.PI - 0.4 + 0.15 * index
      : Math.atan2(treeAt.x - x, treeAt.z - z) + 0.83 * turn
    model.root.position.set(x, 0, searching ? z + 11.84 : z)
    model.root.rotation.y = yaw
    const route = steps[id]
    const advancing = route && t >= route.keys[0][0]
    if (advancing) pacePaku(cast, t, { route, glance: 0, relaxedWalk: true })
    else {
      model.animate(t + 670 + index * 0.15, 'idle')
      settleOn(model.root, model.joints.feet)
      stillFeet(cast, yaw)
    }
    const call = searching && franklin ? accent(t, [14.46, 15.26, 17.12, 17.87]) : 0
    rig.figure.rotation.x += 0.093 * call + 0.13 * shock * (kuroro ? 1 - 0.63 * decision : 0.44)
    if (kuroro) rig.torso.rotation.z += 0.05 * shock * Math.sin(t * 15) * (1 - 0.54 * decision)
    rig.head.rotation.y += searching ? 0.46 * Math.sin(t * 1.65 + index) : 0.19 * turn
    rig.head.rotation.x += 0.19 * shock + (kuroro ? -0.34 * decision : -0.31 * call)
    rig.head.rotation.z += kuroro
      ? 0.027 * shock * Math.sin(t * 17)
      : 0.034 * shock * Math.sin(index)
    if ((searching && franklin) || (!searching && id === 'paku')) {
      for (const side of [0, 1])
        reach(cast, {
          side,
          weight: searching ? 0.84 : 0.88 * shock,
          point: rig.head.localToWorld(new THREE.Vector3(side ? 0.091 : -0.091, -0.144, 0.137)),
        })
    }
    if (uvo && turn > 0)
      reach(cast, {
        side: 1,
        weight: turn * 0.76,
        point: noteAt.clone().add(new THREE.Vector3(0.13, -0.09, 0.09)),
      })
    const line = kuroro ? voice[2] : uvo ? voice[3] : franklin ? voice[0] : 0
    express(actor, t, {
      jaw: line ?? 0,
      brow: -0.29 - 0.33 * shock,
      lift: 0.022 * shock,
      eye: 0.99 + (kuroro ? 0.52 : 0.28) * shock - 0.14 * decision,
      mouthPress: 0.28 + 0.24 * shock,
      frown: 0.21 + 0.63 * shock,
      gazeY: 0.26 * shock,
      mouthSkew: kuroro ? 0.17 * shock * Math.sin(t * 11) : 0,
      pallor: 0.41 * shock,
      tears: kuroro ? 0.92 * shock : 0.21 * shock,
      tremble: kuroro ? 0.7 * shock : 0,
    })
  }
}

function clearingCamera(camera: THREE.PerspectiveCamera, stage: Clearing, t: number) {
  const { grove } = stage
  if (t < 18) {
    camera.position.set(3.21, 2.31, 9.4)
    camera.lookAt(0.02, 1.08, 4.77)
    return 36
  }
  if (t < 33.35) {
    const settle = 1 - smoothstep(t, 29.15, 30.25)
    camera.position.set(2.94, 1.78 + 0.22 * settle, -0.22 + 0.44 * settle)
    camera.lookAt(-0.74, 1.01, -10.83)
    return 40
  }
  if (t < 37.72) {
    const ascent = smoothstep(t, 33.35, 37.72)
    camera.position.set(1.72, 1.55, -9.06)
    camera.lookAt(-0.67, 2.43 + 3.03 * ascent, -13.46)
    return 36
  }
  if (t < 38.32 || (t >= 44.8 && t < 45.8)) {
    camera.position.set(-3.78, 1.65, -10.97)
    camera.lookAt(noteAt)
    return 36
  }
  if (t < 40.64) return portrait(camera, grove.uvo, { x: -0.1, z: -1.7, height: 0.05, lens: 44 })
  if (t < 41.44) {
    camera.position.set(-0.68, 0.25, -10.8)
    camera.lookAt(0.08, 0.11, -9.71)
    return 40
  }
  if (t < 43.9) return portrait(camera, grove.kuroro, { x: 0.54, z: -1.01, height: 0.11, lens: 43 })
  if (t < 47.15) return portrait(camera, grove.uvo, { x: -0.54, z: -1.3, height: 0.13, lens: 44 })
  return portrait(camera, grove.kuroro, { x: -0.29, z: -1.12, height: 0.12, lens: 42 })
}

export function prepareForestSearch() {
  const journey = prepareForestJourney()
  const clearing = prepareClearing()
  const inForest = (t: number) => (t >= 14.36 && t < 18) || t >= forestCut
  return {
    camera(camera: THREE.PerspectiveCamera, time: number) {
      const t = time - 670
      return inForest(t)
        ? clearingCamera(camera, clearing, t)
        : forestJourneyCamera(camera, journey, t)
    },
    scene: (time: number) => (inForest(time - 670) ? clearing.scene : journey.scene),
    play(time: number, voice: Voice) {
      const t = time - 670
      if (inForest(t)) playWoodSearch(clearing, t, voice)
      else playForestJourney(journey, t, voice)
    },
  }
}
