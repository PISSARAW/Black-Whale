import * as THREE from 'three'
import { addHumanHandRig, humanHandRig } from '../../../src/lib/tour/humanHandRig'
import { buildMourningFlowers } from './cast/ensembleSupporting'
import { buildCemetery } from './cemetery'
import { actorAt, faceOn, playCast, smoothstep, walk, type Line, type Mark, type Vec } from './featureActors'
import { buildNeighborhood } from './neighborhood'
import { prepareChurchWalk } from './openingChurchWalk'
import { makeRangerPages } from './openingFirstScriptRoom'
import { express, reach } from './openingScreeningDay'
import { playHall, prepareHall } from './openingScreeningStart'
import { box, monitor, tape } from './openingSet'
import { prepareTroupeWorkshop, salassaWorkshopChair } from './openingTroupeWorkshop'
import { buildSearchForest } from './searchForest'

export type CameraPlan = readonly [number, number, Vec, Vec, number, Vec?]
export type SceneKey = 'parvis' | 'langues' | 'doublage' | 'gradins' | 'repetitions' | 'recherche' | 'retour' | 'tombe'
export const sceneKeys: readonly SceneKey[] = [
  'parvis', 'langues', 'doublage', 'gradins', 'repetitions', 'recherche', 'retour', 'tombe',
]

function makeScene(set: THREE.Group, sky: number, haze: number) {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(sky)
  scene.fog = new THREE.FogExp2(sky, haze)
  const sun = new THREE.DirectionalLight(0xffdfbf, 1.47)
  sun.position.set(-5.3, 8.6, 6.4)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.normalBias = .045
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
  const marks: Mark[] = [['Kuroro', -.12, -5.74, Math.PI, walk([13,-.55,3.8], [56.8,-.12,-5.74], .32)]]
  const shots: CameraPlan[] = [
    [0,10.5,[-9.8,5.48,18],[-.11,3.84,-8.90],37,[3.7,.12,-1.5]],
    [10.5,23.8,[4.85,1.31,5.85],[-.34,.94,-.26],31,[.29,.21,-6.25]],
    [23.8,34,[-2.57,1.22,-4.43],[-.35,1.15,-.54],33,[.10,.24,-.48]],
    [34,45.9,[-2.00,.68,2.25],[2.98,.52,-.65],43,[.56,.12,-.46]],
    [45.9,57,[2.25,1.64,.30],[-.12,1.55,-6.13],36,[-.32,-.05,-2.14]],
  ]
  return { scene, marks, shots, exposure: .88 }
}

const roomShots: Record<'langues' | 'doublage' | 'repetitions', CameraPlan[]> = {
  langues: [
    [0,11.6,[2.41,1.13,2.56],[.28,.97,-.44],36,[-.73,.27,-.55]],
    [11.6,24.7,[-1.60,1.39,-1.92],[-.10,1.08,-.21],38,[.33,-.12,.14]],
    [24.7,40.1,[2.19,1.35,-.53],[-.35,1.09,.13],39,[-.28,.06,-.09]],
    [40.1,52.15,[.48,1.42,1.81],[.14,1.05,-.44],42,[.21,-.05,-.29]],
    [52.15,62,[-.90,1.15,.42],[-.17,.758,-.12],48,[.04,-.11,-.15]],
  ],
  doublage: [
    [0,9.3,[-2.65,1.62,2.15],[.28,1.04,-.31],29,[.48,-.10,-.27]],
    [9.3,24.5,[.72,1.40,1.30],[-.16,1.19,-.74],43,[.12,-.04,-.10]],
    [24.5,38.85,[2.15,1.44,.27],[.05,1.08,-.37],36,[-.32,.08,.28]],
    [38.85,49.1,[-1.58,1.39,.94],[-.13,1.18,-.74],42,[-.04,.04,-.12]],
    [49.1,60,[.23,1.54,-2.23],[.25,1.09,.12],39,[-.19,-.06,.14]],
  ],
  repetitions: [
    [0,9.5,[-2.18,1.62,2.71],[.18,1.07,-.56],30,[.53,-.12,-.55]],
    [9.5,21.9,[-1.25,1.42,1.52],[.56,1.20,-.26],34,[.38,.19,0]],
    [21.9,37.9,[1.86,2.06,2.42],[.30,1.12,-.27],32,[-.34,-.14,-.16]],
    [37.9,49.7,[-1.63,1.32,-1.81],[-.15,1.03,.22],38,[.27,.1,.20]],
    [49.7,62,[1.85,1.79,2.41],[.19,1.12,-.79],33,[-.68,.17,-.13]],
  ],
}

function workshop(key: keyof typeof roomShots) {
  const { scene } = prepareTroupeWorkshop()
  const cassette = tape()
  cassette.position.set(-.34,.74,-.151)
  cassette.rotation.y = .39
  scene.add(cassette)
  const marks: Mark[] = key === 'langues'
    ? [['Kuroro',-.67,.72,2.70],['Paku',.63,-.93,-.52]]
    : key === 'doublage'
      ? [['Salassa',-.19,-.82,.18],['Kuroro',-.96,.64,2.68],
         ['Paku',.97,.44,-2.54],['Sheera',.80,-.98,-.45]]
      : [['Uvô',1.18,-.95,-.57],['Kuroro',-.66,.64,2.83],['Nobunaga',1.45,.29,-1.70],
         ['Feitan',-1.40,-.79,.87],['Phinks',-.04,-1.56,.12],['Paku',-.21,1.10,2.82],
         ['Salassa',-.97,-1.22,.61],['Machi',1.99,-.98,-.65],['Sharl',.96,.99,-2.44]]
  if (key === 'langues') {
    const tv = monitor([1.54,.19,-.24],-.58,0x665c56)
    tv.scale.setScalar(.85)
    scene.add(tv, box([.66,.24,.45],[1.30,.18,-.32],0x514330))
  }
  if (key === 'doublage') {
    const tv = monitor([2.57,.85,-1.34],-.72,0x535f5b)
    tv.scale.setScalar(.85)
    scene.add(tv, box([.79,.65,.56],[2.57,.326,-1.34],0x514330))
    const mic = new THREE.Group()
    mic.add(box([.19,.021,.16],[0,0,0],0x353639), box([.023,.36,.023],[0,.18,0],0x787777))
    const head = new THREE.Mesh(new THREE.CylinderGeometry(.041,.037,.103,14),
      new THREE.MeshStandardMaterial({ color: 0x36363b, roughness: .68 }))
    head.rotation.x = Math.PI * .41
    head.position.set(0,.375,-.024)
    mic.position.set(.18,.744,-.56)
    mic.add(head)
    scene.add(mic)
  }
  if (key === 'repetitions') {
    const chair = salassaWorkshopChair()
    chair.position.set(-.95,0,-1.75)
    scene.add(chair)
  }
  const sheet = makeRangerPages()
  sheet.scale.setScalar(.89)
  sheet.position.set(-.60,.741,-.25)
  scene.add(sheet)
  return { scene, marks, shots: roomShots[key], exposure: .92 }
}

function streets() {
  const scene = makeScene(buildNeighborhood(),0x8e9590,.052)
  const marks: Mark[] = [
    ['Franklin',-.76,.81,Math.PI,walk([9.5,-.67,5.8],[16,-.76,.81])],
    ['Sharl',.79,-.56,2.71,walk([17.3,.77,5.6],[25.2,.79,-.56],.46)],
    ['Paku',-1.11,-.03,-1.39,walk([24.7,-.40,4],[30.5,-1.11,-.03])],
    ['Guardian',-2.03,-.20,1.66],
    ['Nobunaga',.93,-1.81,Math.PI,walk([41.1,1.26,2.9],[47.6,.93,-1.81])],
    ['Machi',-.90,-8.66,.25,walk([49.8,-1.03,-1.9],[58.5,-.90,-8.66])],
    ['Feitan',.53,-10.65,Math.PI,walk([48.8,.72,-3.3],[59,.53,-10.65])],
  ]
  const shots: CameraPlan[] = [
    [0,9.75,[1.78,3.52,10.63],[.15,1,-1.73],33,[-.88,-.43,-1.24]],
    [9.75,26.86,[2.77,1.34,4.75],[-.20,1.08,.37],32,[-.55,.18,-1.43]],
    [26.86,42.92,[-.98,1.28,-2.46],[-1.51,1.15,-.19],35,[.29,.12,.17]],
    [42.92,57.22,[3.07,1.71,2.35],[.06,1.18,-3.12],33,[-1.15,-.23,-1.42]],
    [57.22,70,[1.88,2.37,1.91],[.07,.92,-12.1],39,[-.5,.09,-.73]],
  ]
  return { scene, marks, shots, exposure: .88 }
}

function procession() {
  const scene = makeScene(buildSearchForest(),0x3f5154,.103)
  const marks: Mark[] = [
    ['Uvô',-.60,7.77,0,walk([9.20,-.60,-5.1],[66.20,-.60,7.77],.59)],
    ['Franklin',.62,7.65,0,walk([9.36,.62,-5.22],[66.38,.62,7.65],.59)],
    ['Kuroro',-.33,6.30,0,walk([10.08,-.38,-6.75],[67.10,-.33,6.30],.58)],
    ['Paku',.45,5.42,0,walk([10.73,.42,-7.27],[67.80,.45,5.42],.61)],
    ['Machi',-.35,4.32,0,walk([11.10,-.37,-8.27],[68.18,-.35,4.32],.56)],
    ['Nobunaga',.63,3.84,0,walk([11.64,.65,-8.98],[68.72,.63,3.84],.60)],
  ]
  const shots: CameraPlan[] = [
    [0,12.15,[.57,1.30,12.33],[-.39,1.12,-7.12],43,[-.34,.52,-1.46]],
    [12.15,27.34,[3.09,1.56,5.67],[-.25,1.12,-2.68],39,[-.37,-.34,.19]],
    [27.34,39.18,[-2.41,1.22,6.59],[-.02,1.10,.31],36,[.36,.51,1.69]],
    [39.18,53.35,[2.61,1.33,7.25],[.00,1.17,3.35],42,[-.31,.11,1.32]],
    [53.35,70,[-1.46,2.12,13.50],[.06,1.03,5.35],42,[.10,1.04,2.61]],
  ]
  const cloth = new THREE.Group()
  const fabric = new THREE.MeshStandardMaterial({ color: 0x867b73, roughness: .94 })
  const shroud = new THREE.Mesh(new THREE.SphereGeometry(1,32,16), fabric)
  shroud.scale.set(.38,.115,.58)
  cloth.add(shroud)
  for (const sign of [-1,1]) {
    const foldedEdge = new THREE.Mesh(new THREE.SphereGeometry(1,16,10), fabric)
    foldedEdge.position.set(sign * .342,.032,.17)
    foldedEdge.scale.set(.077,.024,.067)
    cloth.add(foldedEdge)
  }
  scene.add(cloth)
  return { scene, marks, shots, exposure: .76, cloth }
}

function graves() {
  const set = buildCemetery()
  const tree = set.getObjectByName('cemetery-old-tree')!
  tree.position.set(3.77,.023,-.90)
  const scene = makeScene(set,0x858d87,.077)
  const mound = new THREE.Mesh(new THREE.SphereGeometry(1,20,12),
    new THREE.MeshStandardMaterial({ color: 0x6a6152, roughness: .97 }))
  mound.position.set(2.56,.05,.43)
  mound.scale.set(.51,.10,.9)
  scene.add(mound)
  for (const [i,[x,z]] of [[2.34,.33],[2.52,.40],[2.71,.33]].entries()) {
    const flowers = buildMourningFlowers()
    flowers.rotation.set(1.38,.76 * i - .56,-.11)
    flowers.position.set(x,.166,z)
    scene.add(flowers)
  }
  const marks: Mark[] = [
    ['Kuroro',1.68,.81,2.06,walk([31,.02,3.03],[35.8,1.68,.81],.55)],
    ['Uvô',1.16,-.35,1.14],
    ['Paku',2.2,1.48,2.85],['Machi',3.24,1.35,-2.67],['Sharl',3.36,.44,-1.64],
    ['Sheera',3.14,-.44,-.65],['Franklin',2.36,-.90,.34],
  ]
  const shots: CameraPlan[] = [
    [0,12.23,[.83,.49,4.51],[2.75,1.31,-.85],33,[.56,.32,-.38]],
    [12.23,26.08,[-.07,2.41,3.49],[2.62,.76,.16],33,[.51,.19,.04]],
    [26.08,39.16,[.6,1.53,4.20],[1.84,.93,.62],37,[.55,.19,-.25]],
    [39.16,52.13,[1.23,3.10,3.70],[2.51,.31,.05],42,[.23,.86,.06]],
    [52.13,65,[2.94,.56,-.39],[2.61,.18,.38],46,[-.15,-.04,.02]],
  ]
  return { scene, marks, shots, exposure: .91 }
}

export function prepareFeature(key: SceneKey, lines: readonly Line[]) {
  if (key === 'gradins') return prepareAudience(lines)
  const stage = key === 'parvis' ? churchPath()
    : key === 'recherche' ? streets()
      : key === 'retour' ? procession()
        : key === 'tombe' ? graves() : workshop(key)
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
    bunch.position.set(.028,-.045,.055)
    bunch.rotation.set(.30,-.10,-.27)
    actors[0].cast.model.joints.hands[1].add(bunch)
  }
  return {
    ...stage,
    play(t: number, mouth: readonly number[]) {
      playCast(actors,stage.marks,{ lines,t,mouth,solemn: key === 'tombe' || key === 'retour' })
      if ('cloth' in stage && stage.cloth instanceof THREE.Group) {
        const first = actors[0].cast
        const second = actors[1].cast
        const point = first.model.root.position.clone().lerp(second.model.root.position,.5)
        const gait = smoothstep(t,9.20,10.22) * (1 - smoothstep(t,65.6,66.38))
        const sway = Math.sin((t - 9.20) * Math.PI / .59) * gait
        stage.cloth.position.set(point.x,.91 + .011 * Math.abs(sway),point.z + .24)
        stage.cloth.rotation.set(.022 * sway,.035,-.028 * sway)
        for (const [index, carrier] of [first, second].entries()) {
          const side = index ? 0 : 1
          const wrist = stage.cloth.localToWorld(new THREE.Vector3(index ? .397 : -.397,.06,.17))
          reach(carrier,{ side, point: wrist, weight: .99 })
          humanHandRig(carrier.model.joints.hands[side])?.pose('fist', .84)
        }
      }
    },
  }
}

function prepareAudience(lines: readonly Line[]) {
  const hall = prepareHall()
  const speakers = [15,16,24,25,34,41].map((seat, index) => {
    const position = hall.seats[seat]
    if (index < 2) return faceOn(position.cast)
    position.cast.model.root.removeFromParent()
    const lead = actorAt(hall.room, [lines[index][0], position.x, position.z, Math.PI])
    position.cast = lead.cast
    return lead
  })
  const lamp = new THREE.DirectionalLight(0x99b7f1,.47)
  lamp.position.set(0,3,-12.8)
  hall.room.add(lamp)
  const shots: CameraPlan[] = [
    [0,10.5,[.73,3.90,10.94],[0,2.78,-7.04],36,[-.05,-.26,-1.23]],
    [10.5,17.30,[-6.22,2.76,-.60],[.41,1.64,-.83],36,[.51,.10,.12]],
    [17.30,28.36,[3.42,2.15,-6.31],[1.84,1.53,-3.50],36,[.11,-.03,.31]],
    [28.36,41.55,[.48,2.19,-5.43],[.06,1.76,-2.14],33,[-.10,.09,.13]],
    [41.55,55.65,[.28,2.65,-2.95],[0,2.10,.08],34,[-.10,-.06,.29]],
    [55.65,64,[.75,4.63,9.51],[0,3.05,-10.07],36,[-.6,.12,-1.31]],
  ]
  return {
    scene: hall.room, shots, exposure: .99, broadcast: hall.broadcast,
    play(t: number, mouth: readonly number[]) {
      playHall(hall, 23 + t, [])
      for (const [index, seat] of hall.seats.entries()) {
        const { rig, model } = seat.cast
        const delay = 0.13 * (index % 9) + 0.16 * (seat.level / 0.252)
        const event = lines[index % lines.length]
        const discovery = smoothstep(t - delay, event[1] + .1, event[1] + .8)
          - smoothstep(t - delay, event[2] + .2, event[2] + 1.65)
        const screenReaction = 1 - smoothstep(t - delay, .65, 3.8)
        const towardAisle = seat.x > 0 ? 1 : -1
        const glance = (index % 4 === 0 ? -1 : 1) * towardAisle * discovery
        rig.head.rotation.y += .25 * glance
        rig.head.rotation.x -= .09 * screenReaction + .08 * discovery
        rig.torso.rotation.y += .045 * glance
        if (!seat.lead && seat.level <= .78) {
          for (const side of [0, 1]) {
            const gesture = index % 4 === 1 && side === index % 2
              ? .73 * screenReaction + .46 * discovery
              : 0
            const hip = rig.legs[side].getWorldPosition(new THREE.Vector3())
            const knee = rig.knees[side].getWorldPosition(new THREE.Vector3())
            const lap = hip.lerp(knee, .61)
            lap.y += .085
            reach(seat.cast, { side, weight: 1 - gesture, point: lap })
            rig.arms[side].rotation.x -= .22 * gesture
            model.joints.elbows[side].rotation.x -= .21 * gesture
          }
        }
      }
      for (const [i,speaker] of speakers.entries()) {
        const cue = lines[i]
        const attention = smoothstep(t,cue[1] - 1.7,cue[1] + .2) - smoothstep(t,cue[2] + .2,cue[2] + 1.2)
        speaker.cast.rig.head.rotation.y += (i % 2 ? .27 : -.31) * attention
        express(speaker,t + i * .31,{ jaw: mouth[i] ?? 0,eye: .94 + .12 * attention,
          brow: .11 + .16 * attention,gazeY: -.06,smile: .22 * (1 - attention) })
      }
    },
  }
}
