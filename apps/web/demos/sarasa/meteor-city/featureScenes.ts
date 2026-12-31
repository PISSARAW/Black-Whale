import * as THREE from 'three'
import { addHumanHandRig, humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import { buildMourningFlowers } from '../../../src/lib/scenery/meteor-city/cast/ensembleSupporting'
import { buildCemetery } from '../../../src/lib/scenery/meteor-city/cemetery'
import {
  actorAt,
  faceOn,
  playCast,
  smoothstep,
  walk,
  type Line,
  type Mark,
  type Vec,
} from './featureActors'
import { buildNeighborhood } from '../../../src/lib/scenery/meteor-city/neighborhood'
import { prepareChurchWalk } from './openingChurchWalk'
import { makeRangerPages } from './openingFirstScriptRoom'
import { express, reach } from './openingScreeningDay'
import { playHall, prepareHall } from './openingScreeningStart'
import { box, monitor, tape } from './openingSet'
import { prepareTroupeWorkshop, salassaWorkshopChair } from './openingTroupeWorkshop'
import { buildSearchForest } from '../../../src/lib/scenery/meteor-city/searchForest'

export type CameraPlan = readonly [number, number, Vec, Vec, number, Vec?]
export type SceneKey =
  'parvis' | 'langues' | 'doublage' | 'gradins' | 'repetitions' | 'recherche' | 'retour' | 'tombe'
export const sceneKeys: readonly SceneKey[] = [
  'parvis',
  'langues',
  'doublage',
  'gradins',
  'repetitions',
  'recherche',
  'retour',
  'tombe',
]

function makeScene(set: THREE.Group, sky: number, haze: number) {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(sky)
  scene.fog = new THREE.FogExp2(sky, haze)
  const sun = new THREE.DirectionalLight(0xffdfbf, 1.47)
  sun.position.set(-5.3, 8.6, 6.4)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.normalBias = 0.045
  Object.assign(sun.shadow.camera, { top: 10, bottom: -10, left: -12, right: 12, far: 48 })
  set.traverse((part) => {
    if (part instanceof THREE.Mesh) part.receiveShadow = true
  })
  scene.add(set, sun, new THREE.HemisphereLight(0xc4d8e0, 0x544842, 1.61))
  return scene
}

function churchPath() {
  const walkScene = prepareChurchWalk()
  walkScene.cast.model.root.visible = false
  const { scene } = walkScene
  const marks: Mark[] = [
    ['Kuroro', -0.12, -5.74, Math.PI, walk([13, -0.55, 3.8], [56.8, -0.12, -5.74], 0.32)],
  ]
  const shots: CameraPlan[] = [
    [0, 10.5, [-9.8, 5.48, 18], [-0.11, 3.84, -8.9], 37, [3.7, 0.12, -1.5]],
    [10.5, 23.8, [4.85, 1.31, 5.85], [-0.34, 0.94, -0.26], 31, [0.29, 0.21, -6.25]],
    [23.8, 34, [-2.57, 1.22, -4.43], [-0.35, 1.15, -0.54], 33, [0.1, 0.24, -0.48]],
    [34, 45.9, [-2.0, 0.68, 2.25], [2.98, 0.52, -0.65], 43, [0.56, 0.12, -0.46]],
    [45.9, 57, [2.25, 1.64, 0.3], [-0.12, 1.55, -6.13], 36, [-0.32, -0.05, -2.14]],
  ]
  return { scene, marks, shots, exposure: 0.88 }
}

const roomShots: Record<'langues' | 'doublage' | 'repetitions', CameraPlan[]> = {
  langues: [
    [0, 11.6, [2.41, 1.13, 2.56], [0.28, 0.97, -0.44], 36, [-0.73, 0.27, -0.55]],
    [11.6, 24.7, [-1.6, 1.39, -1.92], [-0.1, 1.08, -0.21], 38, [0.33, -0.12, 0.14]],
    [24.7, 40.1, [2.19, 1.35, -0.53], [-0.35, 1.09, 0.13], 39, [-0.28, 0.06, -0.09]],
    [40.1, 52.15, [0.48, 1.42, 1.81], [0.14, 1.05, -0.44], 42, [0.21, -0.05, -0.29]],
    [52.15, 62, [-0.9, 1.15, 0.42], [-0.17, 0.758, -0.12], 48, [0.04, -0.11, -0.15]],
  ],
  doublage: [
    [0, 9.3, [-2.65, 1.62, 2.15], [0.28, 1.04, -0.31], 29, [0.48, -0.1, -0.27]],
    [9.3, 24.5, [0.72, 1.4, 1.3], [-0.16, 1.19, -0.74], 43, [0.12, -0.04, -0.1]],
    [24.5, 38.85, [2.15, 1.44, 0.27], [0.05, 1.08, -0.37], 36, [-0.32, 0.08, 0.28]],
    [38.85, 49.1, [-1.58, 1.39, 0.94], [-0.13, 1.18, -0.74], 42, [-0.04, 0.04, -0.12]],
    [49.1, 60, [0.23, 1.54, -2.23], [0.25, 1.09, 0.12], 39, [-0.19, -0.06, 0.14]],
  ],
  repetitions: [
    [0, 9.5, [-2.18, 1.62, 2.71], [0.18, 1.07, -0.56], 30, [0.53, -0.12, -0.55]],
    [9.5, 21.9, [-1.25, 1.42, 1.52], [0.56, 1.2, -0.26], 34, [0.38, 0.19, 0]],
    [21.9, 37.9, [1.86, 2.06, 2.42], [0.3, 1.12, -0.27], 32, [-0.34, -0.14, -0.16]],
    [37.9, 49.7, [-1.63, 1.32, -1.81], [-0.15, 1.03, 0.22], 38, [0.27, 0.1, 0.2]],
    [49.7, 62, [1.85, 1.79, 2.41], [0.19, 1.12, -0.79], 33, [-0.68, 0.17, -0.13]],
  ],
}

function workshop(key: keyof typeof roomShots) {
  const { scene } = prepareTroupeWorkshop()
  const cassette = tape()
  cassette.position.set(-0.34, 0.74, -0.151)
  cassette.rotation.y = 0.39
  scene.add(cassette)
  const marks: Mark[] =
    key === 'langues'
      ? [
          ['Kuroro', -0.67, 0.72, 2.7],
          ['Paku', 0.63, -0.93, -0.52],
        ]
      : key === 'doublage'
        ? [
            ['Salassa', -0.19, -0.82, 0.18],
            ['Kuroro', -0.96, 0.64, 2.68],
            ['Paku', 0.97, 0.44, -2.54],
            ['Sheera', 0.8, -0.98, -0.45],
          ]
        : [
            ['Uvô', 1.18, -0.95, -0.57],
            ['Kuroro', -0.66, 0.64, 2.83],
            ['Nobunaga', 1.45, 0.29, -1.7],
            ['Feitan', -1.4, -0.79, 0.87],
            ['Phinks', -0.04, -1.56, 0.12],
            ['Paku', -0.21, 1.1, 2.82],
            ['Salassa', -0.97, -1.22, 0.61],
            ['Machi', 1.99, -0.98, -0.65],
            ['Sharl', 0.96, 0.99, -2.44],
          ]
  if (key === 'langues') {
    const tv = monitor([1.54, 0.19, -0.24], -0.58, 0x665c56)
    tv.scale.setScalar(0.85)
    scene.add(tv, box([0.66, 0.24, 0.45], [1.3, 0.18, -0.32], 0x514330))
  }
  if (key === 'doublage') {
    const tv = monitor([2.57, 0.85, -1.34], -0.72, 0x535f5b)
    tv.scale.setScalar(0.85)
    scene.add(tv, box([0.79, 0.65, 0.56], [2.57, 0.326, -1.34], 0x514330))
    const mic = new THREE.Group()
    mic.add(
      box([0.19, 0.021, 0.16], [0, 0, 0], 0x353639),
      box([0.023, 0.36, 0.023], [0, 0.18, 0], 0x787777),
    )
    const head = new THREE.Mesh(
      new THREE.CylinderGeometry(0.041, 0.037, 0.103, 14),
      new THREE.MeshStandardMaterial({ color: 0x36363b, roughness: 0.68 }),
    )
    head.rotation.x = Math.PI * 0.41
    head.position.set(0, 0.375, -0.024)
    mic.position.set(0.18, 0.744, -0.56)
    mic.add(head)
    scene.add(mic)
  }
  if (key === 'repetitions') {
    const chair = salassaWorkshopChair()
    chair.position.set(-0.95, 0, -1.75)
    scene.add(chair)
  }
  const sheet = makeRangerPages()
  sheet.scale.setScalar(0.89)
  sheet.position.set(-0.6, 0.741, -0.25)
  scene.add(sheet)
  return { scene, marks, shots: roomShots[key], exposure: 0.92 }
}

function streets() {
  const scene = makeScene(buildNeighborhood(), 0x8e9590, 0.052)
  const marks: Mark[] = [
    ['Franklin', -0.76, 0.81, Math.PI, walk([9.5, -0.67, 5.8], [16, -0.76, 0.81])],
    ['Sharl', 0.79, -0.56, 2.71, walk([17.3, 0.77, 5.6], [25.2, 0.79, -0.56], 0.46)],
    ['Paku', -1.11, -0.03, -1.39, walk([24.7, -0.4, 4], [30.5, -1.11, -0.03])],
    ['Guardian', -2.03, -0.2, 1.66],
    ['Nobunaga', 0.93, -1.81, Math.PI, walk([41.1, 1.26, 2.9], [47.6, 0.93, -1.81])],
    ['Machi', -0.9, -8.66, 0.25, walk([49.8, -1.03, -1.9], [58.5, -0.9, -8.66])],
    ['Feitan', 0.53, -10.65, Math.PI, walk([48.8, 0.72, -3.3], [59, 0.53, -10.65])],
  ]
  const shots: CameraPlan[] = [
    [0, 9.75, [1.78, 3.52, 10.63], [0.15, 1, -1.73], 33, [-0.88, -0.43, -1.24]],
    [9.75, 26.86, [2.77, 1.34, 4.75], [-0.2, 1.08, 0.37], 32, [-0.55, 0.18, -1.43]],
    [26.86, 42.92, [-0.98, 1.28, -2.46], [-1.51, 1.15, -0.19], 35, [0.29, 0.12, 0.17]],
    [42.92, 57.22, [3.07, 1.71, 2.35], [0.06, 1.18, -3.12], 33, [-1.15, -0.23, -1.42]],
    [57.22, 70, [1.88, 2.37, 1.91], [0.07, 0.92, -12.1], 39, [-0.5, 0.09, -0.73]],
  ]
  return { scene, marks, shots, exposure: 0.88 }
}

function procession() {
  const scene = makeScene(buildSearchForest(), 0x3f5154, 0.103)
  const marks: Mark[] = [
    ['Uvô', -0.6, 7.77, 0, walk([9.2, -0.6, -5.1], [66.2, -0.6, 7.77], 0.59)],
    ['Franklin', 0.62, 7.65, 0, walk([9.36, 0.62, -5.22], [66.38, 0.62, 7.65], 0.59)],
    ['Kuroro', -0.33, 6.3, 0, walk([10.08, -0.38, -6.75], [67.1, -0.33, 6.3], 0.58)],
    ['Paku', 0.45, 5.42, 0, walk([10.73, 0.42, -7.27], [67.8, 0.45, 5.42], 0.61)],
    ['Machi', -0.35, 4.32, 0, walk([11.1, -0.37, -8.27], [68.18, -0.35, 4.32], 0.56)],
    ['Nobunaga', 0.63, 3.84, 0, walk([11.64, 0.65, -8.98], [68.72, 0.63, 3.84], 0.6)],
  ]
  const shots: CameraPlan[] = [
    [0, 12.15, [0.57, 1.3, 12.33], [-0.39, 1.12, -7.12], 43, [-0.34, 0.52, -1.46]],
    [12.15, 27.34, [3.09, 1.56, 5.67], [-0.25, 1.12, -2.68], 39, [-0.37, -0.34, 0.19]],
    [27.34, 39.18, [-2.41, 1.22, 6.59], [-0.02, 1.1, 0.31], 36, [0.36, 0.51, 1.69]],
    [39.18, 53.35, [2.61, 1.33, 7.25], [0.0, 1.17, 3.35], 42, [-0.31, 0.11, 1.32]],
    [53.35, 70, [-1.46, 2.12, 13.5], [0.06, 1.03, 5.35], 42, [0.1, 1.04, 2.61]],
  ]
  const cloth = new THREE.Group()
  const fabric = new THREE.MeshStandardMaterial({ color: 0x867b73, roughness: 0.94 })
  const shroud = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), fabric)
  shroud.scale.set(0.38, 0.115, 0.58)
  cloth.add(shroud)
  for (const sign of [-1, 1]) {
    const foldedEdge = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), fabric)
    foldedEdge.position.set(sign * 0.342, 0.032, 0.17)
    foldedEdge.scale.set(0.077, 0.024, 0.067)
    cloth.add(foldedEdge)
  }
  scene.add(cloth)
  return { scene, marks, shots, exposure: 0.76, cloth }
}

function graves() {
  const set = buildCemetery()
  const tree = set.getObjectByName('cemetery-old-tree')!
  tree.position.set(3.77, 0.023, -0.9)
  const scene = makeScene(set, 0x858d87, 0.077)
  const mound = new THREE.Mesh(
    new THREE.SphereGeometry(1, 20, 12),
    new THREE.MeshStandardMaterial({ color: 0x6a6152, roughness: 0.97 }),
  )
  mound.position.set(2.56, 0.05, 0.43)
  mound.scale.set(0.51, 0.1, 0.9)
  scene.add(mound)
  for (const [i, [x, z]] of [
    [2.34, 0.33],
    [2.52, 0.4],
    [2.71, 0.33],
  ].entries()) {
    const flowers = buildMourningFlowers()
    flowers.rotation.set(1.38, 0.76 * i - 0.56, -0.11)
    flowers.position.set(x, 0.166, z)
    scene.add(flowers)
  }
  const marks: Mark[] = [
    ['Kuroro', 1.68, 0.81, 2.06, walk([31, 0.02, 3.03], [35.8, 1.68, 0.81], 0.55)],
    ['Uvô', 1.16, -0.35, 1.14],
    ['Paku', 2.2, 1.48, 2.85],
    ['Machi', 3.24, 1.35, -2.67],
    ['Sharl', 3.36, 0.44, -1.64],
    ['Sheera', 3.14, -0.44, -0.65],
    ['Franklin', 2.36, -0.9, 0.34],
  ]
  const shots: CameraPlan[] = [
    [0, 12.23, [0.83, 0.49, 4.51], [2.75, 1.31, -0.85], 33, [0.56, 0.32, -0.38]],
    [12.23, 26.08, [-0.07, 2.41, 3.49], [2.62, 0.76, 0.16], 33, [0.51, 0.19, 0.04]],
    [26.08, 39.16, [0.6, 1.53, 4.2], [1.84, 0.93, 0.62], 37, [0.55, 0.19, -0.25]],
    [39.16, 52.13, [1.23, 3.1, 3.7], [2.51, 0.31, 0.05], 42, [0.23, 0.86, 0.06]],
    [52.13, 65, [2.94, 0.56, -0.39], [2.61, 0.18, 0.38], 46, [-0.15, -0.04, 0.02]],
  ]
  return { scene, marks, shots, exposure: 0.91 }
}

export function prepareFeature(key: SceneKey, lines: readonly Line[]) {
  if (key === 'gradins') return prepareAudience(lines)
  const stage =
    key === 'parvis'
      ? churchPath()
      : key === 'recherche'
        ? streets()
        : key === 'retour'
          ? procession()
          : key === 'tombe'
            ? graves()
            : workshop(key)
  const actors = stage.marks.map((mark) => actorAt(stage.scene, mark))
  if (key === 'retour') {
    for (const [index, side] of (['right', 'left'] as const).entries()) {
      const { model, profile } = actors[index].cast
      addHumanHandRig({ THREE, root: model.root, profile, side })
    }
  }
  if (key === 'parvis') {
    const bunch = buildMourningFlowers()
    bunch.scale.setScalar(1.47)
    bunch.position.set(0.028, -0.045, 0.055)
    bunch.rotation.set(0.3, -0.1, -0.27)
    actors[0].cast.model.joints.hands[1].add(bunch)
  }
  return {
    ...stage,
    play(t: number, mouth: readonly number[]) {
      playCast(actors, stage.marks, {
        lines,
        t,
        mouth,
        solemn: key === 'tombe' || key === 'retour',
      })
      if ('cloth' in stage && stage.cloth instanceof THREE.Group) {
        const first = actors[0].cast
        const second = actors[1].cast
        const point = first.model.root.position.clone().lerp(second.model.root.position, 0.5)
        const gait = smoothstep(t, 9.2, 10.22) * (1 - smoothstep(t, 65.6, 66.38))
        const sway = Math.sin(((t - 9.2) * Math.PI) / 0.59) * gait
        stage.cloth.position.set(point.x, 0.91 + 0.011 * Math.abs(sway), point.z + 0.24)
        stage.cloth.rotation.set(0.022 * sway, 0.035, -0.028 * sway)
        for (const [index, carrier] of [first, second].entries()) {
          const side = index ? 0 : 1
          const wrist = stage.cloth.localToWorld(
            new THREE.Vector3(index ? 0.397 : -0.397, 0.06, 0.17),
          )
          reach(carrier, { side, point: wrist, weight: 0.99 })
          humanHandRig(carrier.model.joints.hands[side])?.pose('fist', 0.84)
        }
      }
    },
  }
}

function prepareAudience(lines: readonly Line[]) {
  const hall = prepareHall()
  const speakers = [15, 16, 24, 25, 34, 41].map((seat, index) => {
    const position = hall.seats[seat]
    if (index < 2) return faceOn(position.cast)
    position.cast.model.root.removeFromParent()
    const lead = actorAt(hall.room, [lines[index][0], position.x, position.z, Math.PI])
    position.cast = lead.cast
    return lead
  })
  const lamp = new THREE.DirectionalLight(0x99b7f1, 0.47)
  lamp.position.set(0, 3, -12.8)
  hall.room.add(lamp)
  const shots: CameraPlan[] = [
    [0, 10.5, [0.73, 3.9, 10.94], [0, 2.78, -7.04], 36, [-0.05, -0.26, -1.23]],
    [10.5, 17.3, [-6.22, 2.76, -0.6], [0.41, 1.64, -0.83], 36, [0.51, 0.1, 0.12]],
    [17.3, 28.36, [3.42, 2.15, -6.31], [1.84, 1.53, -3.5], 36, [0.11, -0.03, 0.31]],
    [28.36, 41.55, [0.48, 2.19, -5.43], [0.06, 1.76, -2.14], 33, [-0.1, 0.09, 0.13]],
    [41.55, 55.65, [0.28, 2.65, -2.95], [0, 2.1, 0.08], 34, [-0.1, -0.06, 0.29]],
    [55.65, 64, [0.75, 4.63, 9.51], [0, 3.05, -10.07], 36, [-0.6, 0.12, -1.31]],
  ]
  return {
    scene: hall.room,
    shots,
    exposure: 0.99,
    broadcast: hall.broadcast,
    play(t: number, mouth: readonly number[]) {
      playHall(hall, 23 + t, [])
      for (const [index, seat] of hall.seats.entries()) {
        const { rig, model } = seat.cast
        const delay = 0.13 * (index % 9) + 0.16 * (seat.level / 0.252)
        const event = lines[index % lines.length]
        const discovery =
          smoothstep(t - delay, event[1] + 0.1, event[1] + 0.8) -
          smoothstep(t - delay, event[2] + 0.2, event[2] + 1.65)
        const screenReaction = 1 - smoothstep(t - delay, 0.65, 3.8)
        const towardAisle = seat.x > 0 ? 1 : -1
        const glance = (index % 4 === 0 ? -1 : 1) * towardAisle * discovery
        rig.head.rotation.y += 0.25 * glance
        rig.head.rotation.x -= 0.09 * screenReaction + 0.08 * discovery
        rig.torso.rotation.y += 0.045 * glance
        if (!seat.lead && seat.level <= 0.78) {
          for (const side of [0, 1]) {
            const gesture =
              index % 4 === 1 && side === index % 2 ? 0.73 * screenReaction + 0.46 * discovery : 0
            const hip = rig.legs[side].getWorldPosition(new THREE.Vector3())
            const knee = rig.knees[side].getWorldPosition(new THREE.Vector3())
            const lap = hip.lerp(knee, 0.61)
            lap.y += 0.085
            reach(seat.cast, { side, weight: 1 - gesture, point: lap })
            rig.arms[side].rotation.x -= 0.22 * gesture
            model.joints.elbows[side].rotation.x -= 0.21 * gesture
          }
        }
      }
      for (const [i, speaker] of speakers.entries()) {
        const cue = lines[i]
        const attention =
          smoothstep(t, cue[1] - 1.7, cue[1] + 0.2) - smoothstep(t, cue[2] + 0.2, cue[2] + 1.2)
        speaker.cast.rig.head.rotation.y += (i % 2 ? 0.27 : -0.31) * attention
        express(speaker, t + i * 0.31, {
          jaw: mouth[i] ?? 0,
          eye: 0.94 + 0.12 * attention,
          brow: 0.11 + 0.16 * attention,
          gazeY: -0.06,
          smile: 0.22 * (1 - attention),
        })
      }
    },
  }
}
