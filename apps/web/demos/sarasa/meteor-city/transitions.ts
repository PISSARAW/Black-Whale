import * as THREE from 'three'
import cuts from '../version-longue/plans-40.json'
import { actorAt, playCast, walk, type Mark, type Vec } from './featureActors'
import { buildNeighborhood } from './neighborhood'
import { makeRangerPages } from './openingFirstScriptRoom'
import { prepareRangerBroadcast, loadCleanersReel, updateRangerArgument } from './openingRangerBroadcast'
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

function light(scene: THREE.Scene, sky: number, sun: number, fill: number, power: number) {
  scene.background = new THREE.Color(sky)
  scene.fog = new THREE.FogExp2(sky, .046)
  const keyLight = new THREE.DirectionalLight(sun, power)
  keyLight.position.set(-5.3, 6.4, 2.8)
  keyLight.castShadow = true
  keyLight.shadow.normalBias = .018
  keyLight.shadow.mapSize.set(512, 512)
  Object.assign(keyLight.shadow.camera, { left: -9, right: 9, top: 10, bottom: -10, far: 40 })
  scene.add(keyLight, new THREE.HemisphereLight(fill, 0x66544c, 1.15))
}

function street() {
  const scene = new THREE.Scene()
  const set = buildNeighborhood()
  scene.add(set)
  light(scene, 0xd8b898, 0xffc692, 0xd1d7ec, 2.1)
  const marks: Mark[] = [
    ['Salassa', -.37, -5.8, .26, walk([1.5, -.60, 2.8], [12.4, -.37, -5.8], .40)],
    ['Sheera', .43, -4.4, -2.33, walk([3, .50, 3.5], [16.4, .43, -4.4], .57)],
    ['Paku', -.78, -3.2, 2.94, walk([4.1, -.72, 4.1], [17.6, -.78, -3.2], .53)],
  ]
  const cloth = box([.9, .40, .012], [1.71, 1.94, -4.3], 0x9b6946)
  scene.add(cloth)
  const shots: Shot[] = [
    [8, [4.1, 4.03, 6.6], [-.3, 1.06, -.9], [-2.4, -2.9, -1.6], 36, [0, -.2, -2.4]],
    [14.75, [.50, 1.26, 1.8], [-.25, .95, -4.82], [0, -.03, -3.7], 47, [0, 0, -.9]],
    [24, [1.1, 1.15, -7.52], [-.10, .97, -4.9], [.69, .16, -.22], 38, [.12, 0, .38]],
  ]
  return { scene, marks, shots, play(t: number, cast: ReturnType<typeof actorAt>[]) {
    cloth.rotation.x = .18 * Math.sin(t * 1.23)
    cloth.rotation.y = .10 + .14 * Math.sin(t * .81)
    cast[0].cast.rig.head.rotation.y += .44 * cue(t, [11.4, 12.5, 19.5, 21])
    express(cast[0], t, { eye: .94, smile: .22 + .36 * cue(t, [13.1, 14.8, 21.3, 24]), cheekRaise: .27 })
  }}
}

function workshop() {
  const { scene } = prepareTroupeWorkshop()
  const chair = salassaWorkshopChair()
  chair.position.set(-.66, 0, -1.56)
  chair.rotation.y = .15
  const page = makeRangerPages()
  page.scale.setScalar(.68)
  page.position.set(-.51, .734, -.183)
  scene.add(chair, page)
  const markKuroro: Mark = ['Kuroro', -.58, .36, Math.PI]
  const markSheera: Mark = ['Sheera', .72, -1.11, -.64]
  const markPaku: Mark = ['Paku', .81, .59, -2.41]
  const markSalassa: Mark = ['Salassa', -.64, -1.07, .27]
  const night = key === 'nuit'
  const crt = key === 'crt'
  const rehearsal = key === 'chaise-occupee'
  let broadcast: ReturnType<typeof prepareRangerBroadcast> | undefined
  let glow: THREE.PointLight | undefined
  if (crt) {
    const tv = monitor([-.16, .954, -.59], .12, 0x5d574f)
    tv.scale.setScalar(1.03)
    broadcast = prepareRangerBroadcast(tv.children[3] as THREE.Mesh, true)
    glow = new THREE.PointLight(0x9cbded, 3.4, 3, 1.6)
    glow.position.set(-.16, 1.02, -.22)
    scene.add(tv, glow)
    chair.visible = false
  }
  const tapeDeck = box([.38, .064, .22], [-.02, .759, -.392], 0x2e3130)
  const cartridge = tape()
  cartridge.rotation.set(-Math.PI / 2, .19, -.05)
  cartridge.position.set(.13, .745, -.181)
  const pencil = new THREE.Group()
  const wood = new THREE.MeshStandardMaterial({ color: 0xad5729, roughness: .8 })
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, .145, 7), wood)
  shaft.position.y = .085
  const tip = new THREE.Mesh(new THREE.ConeGeometry(.005, .016, 7), new THREE.MeshStandardMaterial({ color: 0x272531 }))
  tip.rotation.x = Math.PI
  tip.position.y = .007
  pencil.add(shaft, tip)
  const strokes = Array.from({ length: 10 }, (_, i) =>
    box([.009, .001, .002], [-.545 + i * .0088, .745, -.185 + Math.cos(i * 2.8) * .0014], 0x453747))
  if (night) {
    scene.background = new THREE.Color(0x282f43)
    scene.fog = new THREE.FogExp2(0x2d354b, .021)
    for (const part of scene.children) if (part instanceof THREE.Light) part.intensity *= .21
    const lamp = new THREE.PointLight(0xffbf7c, 11, 3.2, 1.4)
    lamp.position.set(-.82, 1.20, .09)
    const candle = new THREE.Mesh(new THREE.CylinderGeometry(.022, .025, .107, 12), new THREE.MeshStandardMaterial({color:0xddbd86}))
    candle.position.set(-.88,.782,.074)
    const flame = new THREE.Mesh(new THREE.SphereGeometry(.010, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffd69a }))
    flame.scale.y = 2.35
    flame.position.set(-.88, .856, .074)
    scene.add(lamp, candle, flame, tapeDeck, cartridge, pencil, ...strokes)
  }
  const paired: Shot[] = [
    [7, [1.18, 1.31, .76], [-.64, .81, -1.22], [-.13, -.04, -.04], 38],
    [13.7, [-.62, .83, -.99], [-.05, 1.01, .28], [.04, .07, .1], 48],
    [18, [1.18, 1.31, .76], [-.64, .81, -1.22], [-.13, -.04, -.04], 38],
  ]
  const shots: Shot[] = night ? [
    [7.6, [-1.49, 1.36, -.56], [-.56, 1.02, .04], [.14, -.04, -.06], 43],
    [15.8, [-.23, 1.44, -.28], [-.51, .77, -.13], [-.055, -.04, -.04], 31],
    [24, [.25, 1.29, -.62], [-.59, 1.08, .11], [-.19, .035, -.05], 39],
  ] : crt ? [
    [5.2, [-1.74, 1.23, .95], [-.6, 1.0, -.18], [.18, -.03, -.49], 42],
    [11.7, [-.04, 1.04, 1.83], [-.15, 1.0, -.5], [-.13, .01, -.54], 31],
    [20, [-1.09, 1.04, -.33], [.45, 1.06, .43], [.04, .05, -.13], 46],
  ] : rehearsal ? [
    ...paired.slice(0, 2),
    [24, [1.18, 1.31, .76], [-.64, .81, -1.22], [-.13, -.04, -.04], 38],
    [32, [-1.94, 1.08, -.04], [-1.24, 1.08, -1.35], [.2, -.06, -.12], 33, [.23, 0, -.41]],
  ] : [paired[0], [18, [1.05, 1.27, .72], [-.64, .81, -1.22], [-.08, -.02, -.06], 38]]
  const marks: Mark[] = night ? [['Kuroro', -.59, .15, Math.PI]] : crt ? [
    markKuroro, markPaku, ['Salassa', -.73, .42, 2.76, walk([0, -1.56, 1.72], [5.1, -.73, .42], .48)],
    ['Sheera', .5, .37, -2.68, walk([1.7, -.75, 1.77], [6.8, .50, .37], .53)],
  ] : rehearsal ? [markPaku, markSheera, markKuroro, ['Salassa', -1.31, -1.28, -.54,
      walk([24, -.64, -1.07], [27.9, -1.31, -1.28], .48)], ['AudienceChild', -1.59, -1.02, 2.44]]
    : [markKuroro, ['Sheera', .72, -1.11, -.73, walk([2.6, 1.39, .87], [8.4, .72, -1.11], .56)]]
  const strip = box([.13,.027,.02], [-1.46, .92, -1.13], 0x9a6f52)
  if (rehearsal) scene.add(strip)
  return { scene, marks, shots, broadcast, play(t: number, cast: ReturnType<typeof actorAt>[]) {
    const pose = (i: number, smile: number, yaw: number, pitch = 0) => {
      const actor = cast[i]
      actor.cast.rig.head.rotation.y += yaw
      actor.cast.rig.head.rotation.x += pitch
      express(actor, t + i * .41, { eye: .91, smile, brow: .11 + smile * .2, cheekRaise: smile * .46 })
    }
    if (night) {
      const turn = smoothstep(t, 6.6, 8.3)
      const jot = THREE.MathUtils.clamp((t - 8.3) / 6.7, 0, 1)
      pencil.position.set(-.55 + jot * .085, .746, -.185 + Math.sin(jot * 34) * .004)
      pencil.rotation.set(.52, -.18, .41)
      pose(0, .017, -.29 * (1 - turn), .31)
      strokes.forEach((stroke, i) => { stroke.visible = (i + 1) / strokes.length <= jot })
      const grip = pencil.localToWorld(new THREE.Vector3(0, .059, 0))
      reach(cast[0].cast, { side: 0, point: grip, weight: .94 })
      return
    }
    if (crt) {
      if (glow) glow.intensity = 3.35 + .35 * Math.sin(t * 9.4)
      const mimic = cue(t, [11.6, 13.4, 14.8, 16.4])
      pose(2, .19 + .56 * mimic, .36 * smoothstep(t, 13.9, 17.4))
      pose(0, .09 + .24 * smoothstep(t, 15.6, 17.8), -.26 * smoothstep(t, 15.6, 18))
      reach(cast[2].cast, { side: 0, point: new THREE.Vector3(-.72, 1.0, .13), weight: mimic * .77 })
      return
    }
    if (rehearsal) {
      const move = cue(t, [2.4, 4.3, 5.25, 6.8])
      chair.position.x = -.66 - .29 * smoothstep(t, 3.2, 5.25)
      const actor = cast[3]
      reach(actor.cast, { side: 0, point: new THREE.Vector3(chair.position.x + .14, .82, -1.69), weight: move })
      pose(3, .10 + .64 * cue(t, [8.1, 8.7, 11.6, 14.9]), -.44 * cue(t, [7,8,12,15]))
      pose(0, .11 + .32 * cue(t, [9.5, 10.1, 12, 14.2]), -.20)
      pose(1, .12 + .28 * cue(t, [10, 11.5, 13, 15]), .30)
      cast[4].cast.model.root.visible = t >= 24
      strip.visible = t >= 24
      reach(actor.cast, { side: 0, point: strip.position.clone(), weight: cue(t, [27.7,28.7,29.8,30.5]) })
      pose(4, .11 + .25 * smoothstep(t, 28.5, 30.3), .16, .08)
    } else {
      chair.position.x = -.95
      pose(0, .02, -.13 * smoothstep(t, 8, 10), .14)
    }
  }}
}

function threshold() {
  const funeral = key === 'seuil-nef'
  const scene = new THREE.Scene()
  light(scene, funeral ? 0x748b8b : 0xb7957b, funeral ? 0xb4c4ca : 0xffc194, 0xd2d5e0, funeral ? 1.26 : 1.9)
  const floor = box([30, .13, 35], [0, -.065, 5], funeral ? 0x565956 : 0x885d4a)
  floor.receiveShadow = true
  const posts = [-1.20,1.20].map(x => box([.23,3.8,.33], [x,1.9,-2.61], 0x554539))
  scene.add(floor, ...posts, box([4.8,3.88,.27], [-3.6,1.94,-2.61],0x725947),
    box([4.8,3.88,.27], [3.6,1.94,-2.61],0x725947),
    box([2.55, .4, .31], [0, 3.61, -2.61], 0x61503e))
  const lightIn = new THREE.PointLight(0xffd397, funeral ? 14 : 8, 12, 1.25)
  lightIn.position.set(-.53, 2.13, -4.1)
  scene.add(lightIn, box([7,3.8,.22], [0,1.9,-7.2], 0x8c7661))
  const door = new THREE.Group()
  door.position.set(1.05, 0, -2.60)
  door.add(box([1.04, 2.92, .085], [-.52, 1.46, 0], 0x553f38))
  for (const x of [-.91, -.69, -.47, -.25])
    door.add(box([.016,2.77,.018],[x,1.46,.049],0x72594c))
  scene.add(door)
  const town = buildNeighborhood()
  town.position.set(.9, -.06, funeral ? 29.5 : 19.2)
  town.rotation.y = Math.PI
  scene.add(town)
  for (const side of [-1, 1]) {
    for (let row = 0; row < 7; row++) {
      const z = -2.47 - (row%3) * .007
      scene.add(box([.39,.245,.21],[side*(1.14+(row%2)*.028),.18+row*.51,z],0x877b68))
    }
    for (const z of [-3.8, -5.7]) {
      scene.add(box([.16,3.8,.22],[side*1.72,1.9,z],0x504840),
        box([.7,.05,.22],[side*1.43,.95,z],0x574339))
      scene.add(new THREE.PointLight(0xffbd76, .9, 2, 1.8))
      const flame = new THREE.Mesh(new THREE.SphereGeometry(.023,10,6),
        new THREE.MeshBasicMaterial({color:0xffd49f}))
      flame.scale.y = 1.8
      flame.position.set(side*1.48,1.05,z)
      scene.add(flame)
    }
  }
  const wet = new THREE.Mesh(new THREE.CircleGeometry(1, 23),
    new THREE.MeshStandardMaterial({color:0x867c6d,metalness:.25,roughness:.31}))
  wet.rotation.x = -Math.PI / 2
  wet.scale.set(.87,1.40,1)
  wet.position.set(.62,.006,-.78)
  if (funeral) scene.add(wet)
  const marks: Mark[] = funeral ? [
    ['Guardian', 1.42, -2.14, -.67],
    ['Uvô', -.52, -4.11, Math.PI, walk([3.8,-.52,2.4],[19.1,-.52,-4.11],.58)],
    ['Franklin', .49, -4.11, Math.PI, walk([4.0,.49,2.5],[19.3,.49,-4.11],.54)],
    ['Kuroro', -.27, -2.84, Math.PI, walk([6.7,-.27,3.2],[21.5,-.27,-2.84],.54)],
  ] : [
    ['Salassa', -.25, -.07, 0.14, walk([0, -.65, -1.76], [3.8, -.25, -.07], .48)],
    ['Paku', .54, -.72, -.07, walk([.3, .32, -2.24], [4, .54, -.72], .51)],
  ]
  const shots: Shot[] = funeral ? [
    [8.5, [-.68, 2.06, 5.38], [-.20, 1.05, -.74], [.48, -.51, -1.39], 46, [.16, .01, -.66]],
    [15.8, [-.43, 1.70, -5.46], [-.01, 1.20, .21], [.27, -.04, -.44], 43, [0, -.03, -2.25]],
    [24, [.07, 1.58, -5.91], [-.05, 1.12, -2.35], [.17, -.08, -.57], 45, [.09, -.12, -1.38]],
  ] : [[4,[-1.88,1.2,.36],[.01,1.13,-1.75],[.56,.04,-.20],42]]
  const bundle = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12),
    new THREE.MeshStandardMaterial({ color: 0x777472, roughness: .96 }))
  bundle.scale.set(.52,.12,.43)
  if (funeral) scene.add(bundle)
  return { scene, marks, shots, play(t: number, cast: ReturnType<typeof actorAt>[]) {
    const opened = funeral ? smoothstep(t, 3.7, 10.5) : .93
    door.rotation.y = -1.61 * opened
    if (!funeral) return
    bundle.position.copy(cast[1].cast.model.root.position).lerp(cast[2].cast.model.root.position, .5)
    const walking = cue(t, [3.8, 4.4, 18.8, 19.3])
    bundle.position.y = .85 + .018 * walking * Math.sin(6.7 * t)
    bundle.position.z -= .33
    bundle.rotation.z = .028 * walking * Math.sin(3.35 * t)
    bundle.updateMatrixWorld(true)
    for (const [i, castIndex] of [1,2].entries()) {
      const point = bundle.localToWorld(new THREE.Vector3(i ? .443 : -.443, -.052, .10))
      reach(cast[castIndex].cast, { side: i ? 1 : 0, point, weight: 1 })
    }
    const guard = cast[0].cast
    const handle = door.localToWorld(new THREE.Vector3(-.89, 1.15, .12))
    reach(guard, { side: 1, point: handle, weight: cue(t, [3, 4, 10.35, 11.15]) })
  }}
}

const stage: Stage = key === 'ruelle' ? street()
  : key === 'seuil-nef' || key === 'seuil-toit' ? threshold() : workshop()
stage.scene.traverse(part => {
  if (part instanceof THREE.Mesh) part.receiveShadow = true
})
const actors = stage.marks.map(mark => actorAt(stage.scene, mark))
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
renderer.setSize(width, width * 9 / 16)
renderer.shadowMap.enabled = true
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = key === 'nuit' ? .92 : .90
document.body.append(renderer.domElement)
const camera = new THREE.PerspectiveCamera(42, 16 / 9, .04, 160)
function render(frame: number) {
  const t = frame / fps
  playCast(actors, stage.marks, { t, mouth: [], lines: [], solemn: ['seuil-nef','chaise-vide','nuit'].includes(key) })
  stage.play(t, actors)
  const index = Math.max(0, stage.shots.findIndex(shot => t < shot[0]))
  const [end, from, to, drift, fov, pan] = stage.shots[index]
  const u = smoothstep(t, stage.shots[index - 1]?.[0] ?? 0, end)
  camera.position.copy(v(from).addScaledVector(v(drift), u))
  camera.lookAt(v(to).addScaledVector(v(pan ?? [0,0,0]), u))
  camera.fov = fov
  camera.updateProjectionMatrix()
  if (stage.broadcast) {
    const reelTime = lerp(2.7, 8.9, smoothstep(t, 4.8, 16.6))
    updateRangerArgument(stage.broadcast, renderer, { seconds: reelTime, reelTime })
  }
  renderer.render(stage.scene, camera)
}
Object.assign(window, { tour395: {
  fps, duration: seconds, cleanersAtlas: loadCleanersReel,
  jpeg(frame: number) { render(frame); return renderer.domElement.toDataURL('image/jpeg', .92).split(',')[1] },
} })
render(0)
