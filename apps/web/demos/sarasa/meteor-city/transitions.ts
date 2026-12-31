import * as THREE from 'three'
import cuts from '../version-longue/plans-40.json'
import { actorAt, playCast, walk, type Mark, type Vec } from './featureActors'
import { buildNeighborhood } from '../../../src/lib/scenery/meteor-city/neighborhood'
import { makeRangerPages } from './openingFirstScriptRoom'
import {
  prepareRangerBroadcast,
  loadCleanersReel,
  updateRangerArgument,
} from './openingRangerBroadcast'
import { express, reach } from './openingScreeningDay'
import { box, monitor, tape } from './openingSet'
import { prepareTroupeWorkshop, salassaWorkshopChair } from './openingTroupeWorkshop'

type Key = Exclude<keyof typeof cuts, 'toit'>
type Shot = readonly [end: number, from: Vec, to: Vec, drift: Vec, fov: number, pan?: Vec]
type Stage = {
  scene: THREE.Scene
  marks: Mark[]
  shots: Shot[]
  broadcast?: ReturnType<typeof prepareRangerBroadcast>
  play(t: number, cast: ReturnType<typeof actorAt>[]): void
}
const params = new URLSearchParams(location.search)
const key = (params.get('scene') ?? 'ruelle') as Key
const width = Number(params.get('width') ?? 1280)
const fps = 24
const { seconds } = cuts[key]
const v = (point: Vec) => new THREE.Vector3(...point)
const { smoothstep, lerp } = THREE.MathUtils
const cue = (t: number, marks: [number, number, number, number]) =>
  smoothstep(t, marks[0], marks[1]) * (1 - smoothstep(t, marks[2], marks[3]))

function light(
  scene: THREE.Scene,
  sky: number,
  { sun, fill, power }: { sun: number; fill: number; power: number },
) {
  scene.background = new THREE.Color(sky)
  scene.fog = new THREE.FogExp2(sky, 0.046)
  const keyLight = new THREE.DirectionalLight(sun, power)
  keyLight.position.set(-5.3, 6.4, 2.8)
  keyLight.castShadow = true
  keyLight.shadow.normalBias = 0.018
  keyLight.shadow.mapSize.set(512, 512)
  Object.assign(keyLight.shadow.camera, { left: -9, right: 9, top: 10, bottom: -10, far: 40 })
  scene.add(keyLight, new THREE.HemisphereLight(fill, 0x66544c, 1.15))
}

function street() {
  const scene = new THREE.Scene()
  const set = buildNeighborhood()
  scene.add(set)
  light(scene, 0xd8b898, { sun: 0xffc692, fill: 0xd1d7ec, power: 2.1 })
  const marks: Mark[] = [
    ['Salassa', -0.37, -5.8, 0.26, walk([1.5, -0.6, 2.8], [12.4, -0.37, -5.8], 0.4)],
    ['Sheera', 0.43, -4.4, -2.33, walk([3, 0.5, 3.5], [16.4, 0.43, -4.4], 0.57)],
    ['Paku', -0.78, -3.2, 2.94, walk([4.1, -0.72, 4.1], [17.6, -0.78, -3.2], 0.53)],
  ]
  const cloth = box([0.9, 0.4, 0.012], [1.71, 1.94, -4.3], 0x9b6946)
  scene.add(cloth)
  const shots: Shot[] = [
    [8, [4.1, 4.03, 6.6], [-0.3, 1.06, -0.9], [-2.4, -2.9, -1.6], 36, [0, -0.2, -2.4]],
    [14.75, [0.5, 1.26, 1.8], [-0.25, 0.95, -4.82], [0, -0.03, -3.7], 47, [0, 0, -0.9]],
    [24, [1.1, 1.15, -7.52], [-0.1, 0.97, -4.9], [0.69, 0.16, -0.22], 38, [0.12, 0, 0.38]],
  ]
  return {
    scene,
    marks,
    shots,
    play(t: number, cast: ReturnType<typeof actorAt>[]) {
      cloth.rotation.x = 0.18 * Math.sin(t * 1.23)
      cloth.rotation.y = 0.1 + 0.14 * Math.sin(t * 0.81)
      cast[0].cast.rig.head.rotation.y += 0.44 * cue(t, [11.4, 12.5, 19.5, 21])
      express(cast[0], t, {
        eye: 0.94,
        smile: 0.22 + 0.36 * cue(t, [13.1, 14.8, 21.3, 24]),
        cheekRaise: 0.27,
      })
    },
  }
}

function workshop() {
  const { scene } = prepareTroupeWorkshop()
  const chair = salassaWorkshopChair()
  chair.position.set(-0.66, 0, -1.56)
  chair.rotation.y = 0.15
  const page = makeRangerPages()
  page.scale.setScalar(0.68)
  page.position.set(-0.51, 0.734, -0.183)
  scene.add(chair, page)
  const markKuroro: Mark = ['Kuroro', -0.58, 0.36, Math.PI]
  const markSheera: Mark = ['Sheera', 0.72, -1.11, -0.64]
  const markPaku: Mark = ['Paku', 0.81, 0.59, -2.41]

  const night = key === 'nuit'
  const crt = key === 'crt'
  const rehearsal = key === 'chaise-occupee'
  let broadcast: ReturnType<typeof prepareRangerBroadcast> | undefined
  let glow: THREE.PointLight | undefined
  if (crt) {
    const tv = monitor([-0.16, 0.954, -0.59], 0.12, 0x5d574f)
    tv.scale.setScalar(1.03)
    broadcast = prepareRangerBroadcast(tv.children[3] as THREE.Mesh, true)
    glow = new THREE.PointLight(0x9cbded, 3.4, 3, 1.6)
    glow.position.set(-0.16, 1.02, -0.22)
    scene.add(tv, glow)
    chair.visible = false
  }
  const tapeDeck = box([0.38, 0.064, 0.22], [-0.02, 0.759, -0.392], 0x2e3130)
  const cartridge = tape()
  cartridge.rotation.set(-Math.PI / 2, 0.19, -0.05)
  cartridge.position.set(0.13, 0.745, -0.181)
  const pencil = new THREE.Group()
  const wood = new THREE.MeshStandardMaterial({ color: 0xad5729, roughness: 0.8 })
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.145, 7), wood)
  shaft.position.y = 0.085
  const tip = new THREE.Mesh(
    new THREE.ConeGeometry(0.005, 0.016, 7),
    new THREE.MeshStandardMaterial({ color: 0x272531 }),
  )
  tip.rotation.x = Math.PI
  tip.position.y = 0.007
  pencil.add(shaft, tip)
  const strokes = Array.from({ length: 10 }, (_, i) =>
    box(
      [0.009, 0.001, 0.002],
      [-0.545 + i * 0.0088, 0.745, -0.185 + Math.cos(i * 2.8) * 0.0014],
      0x453747,
    ),
  )
  if (night) {
    scene.background = new THREE.Color(0x282f43)
    scene.fog = new THREE.FogExp2(0x2d354b, 0.021)
    for (const part of scene.children) if (part instanceof THREE.Light) part.intensity *= 0.21
    const lamp = new THREE.PointLight(0xffbf7c, 11, 3.2, 1.4)
    lamp.position.set(-0.82, 1.2, 0.09)
    const candle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.025, 0.107, 12),
      new THREE.MeshStandardMaterial({ color: 0xddbd86 }),
    )
    candle.position.set(-0.88, 0.782, 0.074)
    const flame = new THREE.Mesh(
      new THREE.SphereGeometry(0.01, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0xffd69a }),
    )
    flame.scale.y = 2.35
    flame.position.set(-0.88, 0.856, 0.074)
    scene.add(lamp, candle, flame, tapeDeck, cartridge, pencil, ...strokes)
  }
  const paired: Shot[] = [
    [7, [1.18, 1.31, 0.76], [-0.64, 0.81, -1.22], [-0.13, -0.04, -0.04], 38],
    [13.7, [-0.62, 0.83, -0.99], [-0.05, 1.01, 0.28], [0.04, 0.07, 0.1], 48],
    [18, [1.18, 1.31, 0.76], [-0.64, 0.81, -1.22], [-0.13, -0.04, -0.04], 38],
  ]
  const shots: Shot[] = night
    ? [
        [7.6, [-1.49, 1.36, -0.56], [-0.56, 1.02, 0.04], [0.14, -0.04, -0.06], 43],
        [15.8, [-0.23, 1.44, -0.28], [-0.51, 0.77, -0.13], [-0.055, -0.04, -0.04], 31],
        [24, [0.25, 1.29, -0.62], [-0.59, 1.08, 0.11], [-0.19, 0.035, -0.05], 39],
      ]
    : crt
      ? [
          [5.2, [-1.74, 1.23, 0.95], [-0.6, 1.0, -0.18], [0.18, -0.03, -0.49], 42],
          [11.7, [-0.04, 1.04, 1.83], [-0.15, 1.0, -0.5], [-0.13, 0.01, -0.54], 31],
          [20, [-1.09, 1.04, -0.33], [0.45, 1.06, 0.43], [0.04, 0.05, -0.13], 46],
        ]
      : rehearsal
        ? [
            ...paired.slice(0, 2),
            [24, [1.18, 1.31, 0.76], [-0.64, 0.81, -1.22], [-0.13, -0.04, -0.04], 38],
            [
              32,
              [-1.94, 1.08, -0.04],
              [-1.24, 1.08, -1.35],
              [0.2, -0.06, -0.12],
              33,
              [0.23, 0, -0.41],
            ],
          ]
        : [paired[0], [18, [1.05, 1.27, 0.72], [-0.64, 0.81, -1.22], [-0.08, -0.02, -0.06], 38]]
  const marks: Mark[] = night
    ? [['Kuroro', -0.59, 0.15, Math.PI]]
    : crt
      ? [
          markKuroro,
          markPaku,
          ['Salassa', -0.73, 0.42, 2.76, walk([0, -1.56, 1.72], [5.1, -0.73, 0.42], 0.48)],
          ['Sheera', 0.5, 0.37, -2.68, walk([1.7, -0.75, 1.77], [6.8, 0.5, 0.37], 0.53)],
        ]
      : rehearsal
        ? [
            markPaku,
            markSheera,
            markKuroro,
            ['Salassa', -1.31, -1.28, -0.54, walk([24, -0.64, -1.07], [27.9, -1.31, -1.28], 0.48)],
            ['AudienceChild', -1.59, -1.02, 2.44],
          ]
        : [
            markKuroro,
            ['Sheera', 0.72, -1.11, -0.73, walk([2.6, 1.39, 0.87], [8.4, 0.72, -1.11], 0.56)],
          ]
  const strip = box([0.13, 0.027, 0.02], [-1.46, 0.92, -1.13], 0x9a6f52)
  if (rehearsal) scene.add(strip)
  return {
    scene,
    marks,
    shots,
    broadcast,
    play(t: number, cast: ReturnType<typeof actorAt>[]) {
      const pose = (
        i: number,
        smile: number,
        { yaw, pitch = 0 }: { yaw: number; pitch?: number },
      ) => {
        const actor = cast[i]
        actor.cast.rig.head.rotation.y += yaw
        actor.cast.rig.head.rotation.x += pitch
        express(actor, t + i * 0.41, {
          eye: 0.91,
          smile,
          brow: 0.11 + smile * 0.2,
          cheekRaise: smile * 0.46,
        })
      }
      if (night) {
        const turn = smoothstep(t, 6.6, 8.3)
        const jot = THREE.MathUtils.clamp((t - 8.3) / 6.7, 0, 1)
        pencil.position.set(-0.55 + jot * 0.085, 0.746, -0.185 + Math.sin(jot * 34) * 0.004)
        pencil.rotation.set(0.52, -0.18, 0.41)
        pose(0, 0.017, { yaw: -0.29 * (1 - turn), pitch: 0.31 })
        strokes.forEach((stroke, i) => {
          stroke.visible = (i + 1) / strokes.length <= jot
        })
        const grip = pencil.localToWorld(new THREE.Vector3(0, 0.059, 0))
        reach(cast[0].cast, { side: 0, point: grip, weight: 0.94 })
        return
      }
      if (crt) {
        if (glow) glow.intensity = 3.35 + 0.35 * Math.sin(t * 9.4)
        const mimic = cue(t, [11.6, 13.4, 14.8, 16.4])
        pose(2, 0.19 + 0.56 * mimic, { yaw: 0.36 * smoothstep(t, 13.9, 17.4) })
        pose(0, 0.09 + 0.24 * smoothstep(t, 15.6, 17.8), { yaw: -0.26 * smoothstep(t, 15.6, 18) })
        reach(cast[2].cast, {
          side: 0,
          point: new THREE.Vector3(-0.72, 1.0, 0.13),
          weight: mimic * 0.77,
        })
        return
      }
      if (rehearsal) {
        const move = cue(t, [2.4, 4.3, 5.25, 6.8])
        chair.position.x = -0.66 - 0.29 * smoothstep(t, 3.2, 5.25)
        const actor = cast[3]
        reach(actor.cast, {
          side: 0,
          point: new THREE.Vector3(chair.position.x + 0.14, 0.82, -1.69),
          weight: move,
        })
        pose(3, 0.1 + 0.64 * cue(t, [8.1, 8.7, 11.6, 14.9]), {
          yaw: -0.44 * cue(t, [7, 8, 12, 15]),
        })
        pose(0, 0.11 + 0.32 * cue(t, [9.5, 10.1, 12, 14.2]), { yaw: -0.2 })
        pose(1, 0.12 + 0.28 * cue(t, [10, 11.5, 13, 15]), { yaw: 0.3 })
        cast[4].cast.model.root.visible = t >= 24
        strip.visible = t >= 24
        reach(actor.cast, {
          side: 0,
          point: strip.position.clone(),
          weight: cue(t, [27.7, 28.7, 29.8, 30.5]),
        })
        pose(4, 0.11 + 0.25 * smoothstep(t, 28.5, 30.3), { yaw: 0.16, pitch: 0.08 })
      } else {
        chair.position.x = -0.95
        pose(0, 0.02, { yaw: -0.13 * smoothstep(t, 8, 10), pitch: 0.14 })
      }
    },
  }
}

function threshold() {
  const funeral = key === 'seuil-nef'
  const scene = new THREE.Scene()
  light(scene, funeral ? 0x748b8b : 0xb7957b, {
    sun: funeral ? 0xb4c4ca : 0xffc194,
    fill: 0xd2d5e0,
    power: funeral ? 1.26 : 1.9,
  })
  const floor = box([30, 0.13, 35], [0, -0.065, 5], funeral ? 0x565956 : 0x885d4a)
  floor.receiveShadow = true
  const posts = [-1.2, 1.2].map((x) => box([0.23, 3.8, 0.33], [x, 1.9, -2.61], 0x554539))
  scene.add(
    floor,
    ...posts,
    box([4.8, 3.88, 0.27], [-3.6, 1.94, -2.61], 0x725947),
    box([4.8, 3.88, 0.27], [3.6, 1.94, -2.61], 0x725947),
    box([2.55, 0.4, 0.31], [0, 3.61, -2.61], 0x61503e),
  )
  const lightIn = new THREE.PointLight(0xffd397, funeral ? 14 : 8, 12, 1.25)
  lightIn.position.set(-0.53, 2.13, -4.1)
  scene.add(lightIn, box([7, 3.8, 0.22], [0, 1.9, -7.2], 0x8c7661))
  const door = new THREE.Group()
  door.position.set(1.05, 0, -2.6)
  door.add(box([1.04, 2.92, 0.085], [-0.52, 1.46, 0], 0x553f38))
  for (const x of [-0.91, -0.69, -0.47, -0.25])
    door.add(box([0.016, 2.77, 0.018], [x, 1.46, 0.049], 0x72594c))
  scene.add(door)
  const town = buildNeighborhood()
  town.position.set(0.9, -0.06, funeral ? 29.5 : 19.2)
  town.rotation.y = Math.PI
  scene.add(town)
  for (const side of [-1, 1]) {
    for (let row = 0; row < 7; row++) {
      const z = -2.47 - (row % 3) * 0.007
      scene.add(
        box(
          [0.39, 0.245, 0.21],
          [side * (1.14 + (row % 2) * 0.028), 0.18 + row * 0.51, z],
          0x877b68,
        ),
      )
    }
    for (const z of [-3.8, -5.7]) {
      scene.add(
        box([0.16, 3.8, 0.22], [side * 1.72, 1.9, z], 0x504840),
        box([0.7, 0.05, 0.22], [side * 1.43, 0.95, z], 0x574339),
      )
      scene.add(new THREE.PointLight(0xffbd76, 0.9, 2, 1.8))
      const flame = new THREE.Mesh(
        new THREE.SphereGeometry(0.023, 10, 6),
        new THREE.MeshBasicMaterial({ color: 0xffd49f }),
      )
      flame.scale.y = 1.8
      flame.position.set(side * 1.48, 1.05, z)
      scene.add(flame)
    }
  }
  const wet = new THREE.Mesh(
    new THREE.CircleGeometry(1, 23),
    new THREE.MeshStandardMaterial({ color: 0x867c6d, metalness: 0.25, roughness: 0.31 }),
  )
  wet.rotation.x = -Math.PI / 2
  wet.scale.set(0.87, 1.4, 1)
  wet.position.set(0.62, 0.006, -0.78)
  if (funeral) scene.add(wet)
  const marks: Mark[] = funeral
    ? [
        ['Guardian', 1.42, -2.14, -0.67],
        ['Uvô', -0.52, -4.11, Math.PI, walk([3.8, -0.52, 2.4], [19.1, -0.52, -4.11], 0.58)],
        ['Franklin', 0.49, -4.11, Math.PI, walk([4.0, 0.49, 2.5], [19.3, 0.49, -4.11], 0.54)],
        ['Kuroro', -0.27, -2.84, Math.PI, walk([6.7, -0.27, 3.2], [21.5, -0.27, -2.84], 0.54)],
      ]
    : [
        ['Salassa', -0.25, -0.07, 0.14, walk([0, -0.65, -1.76], [3.8, -0.25, -0.07], 0.48)],
        ['Paku', 0.54, -0.72, -0.07, walk([0.3, 0.32, -2.24], [4, 0.54, -0.72], 0.51)],
      ]
  const shots: Shot[] = funeral
    ? [
        [
          8.5,
          [-0.68, 2.06, 5.38],
          [-0.2, 1.05, -0.74],
          [0.48, -0.51, -1.39],
          46,
          [0.16, 0.01, -0.66],
        ],
        [
          15.8,
          [-0.43, 1.7, -5.46],
          [-0.01, 1.2, 0.21],
          [0.27, -0.04, -0.44],
          43,
          [0, -0.03, -2.25],
        ],
        [
          24,
          [0.07, 1.58, -5.91],
          [-0.05, 1.12, -2.35],
          [0.17, -0.08, -0.57],
          45,
          [0.09, -0.12, -1.38],
        ],
      ]
    : [[4, [-1.88, 1.2, 0.36], [0.01, 1.13, -1.75], [0.56, 0.04, -0.2], 42]]
  const bundle = new THREE.Mesh(
    new THREE.SphereGeometry(1, 24, 12),
    new THREE.MeshStandardMaterial({ color: 0x777472, roughness: 0.96 }),
  )
  bundle.scale.set(0.52, 0.12, 0.43)
  if (funeral) scene.add(bundle)
  return {
    scene,
    marks,
    shots,
    play(t: number, cast: ReturnType<typeof actorAt>[]) {
      const opened = funeral ? smoothstep(t, 3.7, 10.5) : 0.93
      door.rotation.y = -1.61 * opened
      if (!funeral) return
      bundle.position
        .copy(cast[1].cast.model.root.position)
        .lerp(cast[2].cast.model.root.position, 0.5)
      const walking = cue(t, [3.8, 4.4, 18.8, 19.3])
      bundle.position.y = 0.85 + 0.018 * walking * Math.sin(6.7 * t)
      bundle.position.z -= 0.33
      bundle.rotation.z = 0.028 * walking * Math.sin(3.35 * t)
      bundle.updateMatrixWorld(true)
      for (const [i, castIndex] of [1, 2].entries()) {
        const point = bundle.localToWorld(new THREE.Vector3(i ? 0.443 : -0.443, -0.052, 0.1))
        reach(cast[castIndex].cast, { side: i ? 1 : 0, point, weight: 1 })
      }
      const guard = cast[0].cast
      const handle = door.localToWorld(new THREE.Vector3(-0.89, 1.15, 0.12))
      reach(guard, { side: 1, point: handle, weight: cue(t, [3, 4, 10.35, 11.15]) })
    },
  }
}

const stage: Stage =
  key === 'ruelle'
    ? street()
    : key === 'seuil-nef' || key === 'seuil-toit'
      ? threshold()
      : workshop()
stage.scene.traverse((part) => {
  if (part instanceof THREE.Mesh) part.receiveShadow = true
})
const actors = stage.marks.map((mark) => actorAt(stage.scene, mark))
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
renderer.setSize(width, (width * 9) / 16)
renderer.shadowMap.enabled = true
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = key === 'nuit' ? 0.92 : 0.9
document.body.append(renderer.domElement)
const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.04, 160)
function render(frame: number) {
  const t = frame / fps
  playCast(actors, stage.marks, {
    t,
    mouth: [],
    lines: [],
    solemn: ['seuil-nef', 'chaise-vide', 'nuit'].includes(key),
  })
  stage.play(t, actors)
  const index = Math.max(
    0,
    stage.shots.findIndex((shot) => t < shot[0]),
  )
  const [end, from, to, drift, fov, pan] = stage.shots[index]
  const u = smoothstep(t, stage.shots[index - 1]?.[0] ?? 0, end)
  camera.position.copy(v(from).addScaledVector(v(drift), u))
  camera.lookAt(v(to).addScaledVector(v(pan ?? [0, 0, 0]), u))
  camera.fov = fov
  camera.updateProjectionMatrix()
  if (stage.broadcast) {
    const reelTime = lerp(2.7, 8.9, smoothstep(t, 4.8, 16.6))
    updateRangerArgument(stage.broadcast, renderer, { seconds: reelTime, reelTime })
  }
  renderer.render(stage.scene, camera)
}
Object.assign(window, {
  tour395: {
    fps,
    duration: seconds,
    cleanersAtlas: loadCleanersReel,
    jpeg(frame: number) {
      render(frame)
      return renderer.domElement.toDataURL('image/jpeg', 0.92).split(',')[1]
    },
  },
})
render(0)
