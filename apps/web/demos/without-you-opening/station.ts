import { floorShade, groundStride, plantSeatedShoes, shoeShades } from './physicalContact'
import * as THREE from 'three'
import { floorOf, theShip } from '../../src/lib/tour/blueprint'
import { EMPTY_WORLD } from '../../src/lib/tour/cast/worldPieces'
import { createDeckMaterials } from '../../src/lib/tour/deckMaterials'
import type { DoorGroupWithAnimators } from '../../src/lib/tour/doorView'
import {
  buildPoliceStationDetails,
  POLICE_SPACES,
  POLICE_SAFETY,
} from '../../src/lib/tour/policeStationView'
import { qualityProfile } from '../../src/lib/tour/quality'
import { TierView } from '../../src/lib/tour/TierView'
import { ease, face, fitShoulders, performer, type Performer } from './cast'
import { observationStart, stationStart } from './observationDeck'
import { arc, progress, walk, type MouthAt } from './passage'
import { touch } from './wormMotion'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const mix = THREE.MathUtils.lerp
const roomId = 'interior-police-station'
const chair = v(-5.5, 0.098, -14.66)
const interviewMark = v(-4.36, 0, -12.42)

function stationSet(animateChair: boolean) {
  const ship = theShip()
  const plan = ship.plans.get(roomId)!
  const floor = floorOf(ship.spaces.get(POLICE_SAFETY)!, plan.tier)
  const view = new TierView(
    THREE,
    createDeckMaterials(THREE, qualityProfile({ tier: 'low', coarse: false })),
  )
  const built = view.build({
    ship,
    world: EMPTY_WORLD,
    tierId: roomId,
    reveal: false,
    dustScale: 0,
  })
  const findDoor = (group?: DoorGroupWithAnimators) =>
    group?.animatedDoors?.find(({ center: [x, z] }) => x < -0.3 && Math.abs(z + 10) < 0.55)
  let door
  for (const room of built.rooms) {
    room.mesh.visible = POLICE_SPACES.has(room.spaceId)
    room.edges.visible = false
    if (room.doors?.children[0]) room.doors.children[0].onBeforeRender = () => {}
    door ??= findDoor(room.doors as DoorGroupWithAnimators | undefined)
    if (animateChair && room.spaceId === POLICE_SAFETY && room.details) {
      room.details.visible = false
      const replacement = buildPoliceStationDetails({
        THREE,
        plan,
        spaceId: POLICE_SAFETY,
        reveal: false,
        omitNearChair: true,
      })
      if (replacement) room.mesh.add(replacement)
    }
  }
  if (!door) throw Error('Missing native Community Safety Section door')
  if (built.lampAir) built.lampAir.visible = false
  built.root.position.y = -floor
  return { root: built.root, door }
}

export function dressJacket(who: Performer) {
  const shades = new Map([
    [0xc6cad8, 0x242831],
    [0xe7e4e7, 0x4a4b56],
  ])
  who.root.traverse((node) => {
    if (!(node instanceof THREE.Mesh && node.material instanceof THREE.MeshBasicMaterial)) return
    const shade = shades.get(node.material.color.getHex())
    if (shade === undefined) return
    node.material = node.material.clone()
    node.material.color.setHex(shade)
  })
}

function pathFor(center: THREE.Vector3) {
  return {
    start: center.clone().add(v(-2.4, 0, 3.14)),
    stop: center.clone().add(v(-0.06, 0, 0.73)),
    through: center.clone().add(v(0.07, 0, -0.73)),
    center,
  }
}
type Path = ReturnType<typeof pathFor>

function openHandle(t: number, who: Performer, center: THREE.Vector3) {
  const reaches = arc(t, [8.63, 9.14, 9.4, 9.78])
  const wrist = center.clone().add(v(0.13 + 0.16 * ease(9.17, 9.58, t), 1.09, 0.15))
  touch(who, 0, {
    point: wrist,
    amount: 0.92 * reaches,
    fingers: v(-0.28, -0.22, -0.91),
    palm: v(-0.17, -0.93, -0.18),
    pole: who.root.localToWorld(v(-0.34, 0.91, 0.08)),
    pose: 'book',
  })
}

function mizaistomRoute(t: number, who: Performer, path: Path) {
  const first = progress(t, [2.09, 7.1, 0.54])
  const threshold = progress(t, [9.14, 10.82, 0.37])
  const inside = progress(t, [10.82, 12.8, 0.51])
  const side = ease(7.37, 8.02, t) * (1 - ease(8.53, 9.09, t))
  const walkOn = arc(t, [2.06, 2.68, 6.64, 7.27]) + arc(t, [9.12, 9.73, 12.27, 12.85])
  who.root.position
    .copy(path.start)
    .lerp(path.stop, first)
    .lerp(path.through, threshold)
    .lerp(interviewMark, inside)
  const towardDoor = Math.atan2(path.stop.x - path.start.x, path.stop.z - path.start.z)
  const towardTable = Math.atan2(interviewMark.x - path.through.x, interviewMark.z - path.through.z)
  who.root.rotation.y =
    mix(mix(towardDoor, Math.PI, ease(6.2, 7.36, t)), towardTable, ease(10.43, 11.16, t)) -
    0.69 * side +
    (3.51 - towardTable) * ease(12.26, 13.43, t)
  walk(
    who,
    first * path.start.distanceTo(path.stop) +
      threshold * path.stop.distanceTo(path.through) +
      inside * path.through.distanceTo(interviewMark),
    walkOn,
  )
  const entersFacing = ease(9.43, 10.77, t)
  const arrival = arc(t, [11.77, 12.35, 12.89, 13.78])
  who.rig.figure.rotation.x += 0.048 * walkOn - 0.031 * arrival
  who.rig.figure.rotation.y += 0.09 * side - 0.055 * entersFacing * (1 - inside)
  who.head.rotation.y += 0.37 * side + 0.14 * entersFacing * (1 - inside)
  who.head.rotation.z -= 0.04 * arrival
  groundStride(who)
}

function mizaistomActs(t: number, who: Performer, cue: { path: Path; mouthAt: MouthAt }) {
  const asks = arc(t, [11.38, 12.55, 15.82, 16.88])
  who.update(t + 2.7)
  mizaistomRoute(t, who, cue.path)
  who.head.rotation.x += 0.035 + 0.084 * asks
  const phrasing = arc(t, [12.73, 13.01, 13.24, 13.7])
  const awaiting = arc(t, [14.9, 15.58, 16.23, 16.8])
  who.rig.figure.rotation.x += 0.037 * asks + 0.009 * Math.sin(t * 2.4)
  who.head.rotation.x += 0.047 * phrasing - 0.03 * awaiting
  who.head.rotation.y -= 0.09 * awaiting
  face(who, {
    t: t + 0.8,
    mouth: cue.mouthAt('mizaistom'),
    look: -0.03,
    details: { brow: 0.15 - 0.09 * asks, gazeY: -0.009 * asks, mouthPress: 0.12 - 0.065 * asks },
  })
  openHandle(t, who, cue.path.center)
  groundStride(who)
}

function aideActs(t: number, who: Performer, cue: { path: Path; mouthAt: MouthAt }) {
  const advance = progress(t, [2.14, 7.04, 0.59])
  const speaks = arc(t, [2.91, 3.41, 5.89, 6.82])
  who.update(t + 4.1)
  who.root.position
    .copy(cue.path.start)
    .lerp(cue.path.stop, advance)
    .add(v(-0.62, 0, 0.53))
  who.root.rotation.y = mix(2.35, 2.86, ease(6.12, 7.2, t))
  walk(who, advance * cue.path.start.distanceTo(cue.path.stop), arc(t, [2.05, 2.71, 6.62, 7.16]))
  groundStride(who)
  who.head.rotation.y += 0.63 * speaks
  who.head.rotation.x += 0.065 * speaks
  face(who, {
    t: t + 0.09,
    mouth: cue.mouthAt('guard'),
    look: 0.2 * speaks,
    details: { brow: 0.12 },
  })
}

export function stationFugetsu(t: number, who: Performer, mouthAt?: MouthAt) {
  const rises = ease(16.78, 18.73, t)
  const breath = arc(t, [17.06, 17.73, 18.24, 19.35])
  who.update(t + 12.6)
  who.rig.figure.rotation.x += 0.11 - 0.055 * rises
  who.rig.figure.rotation.z -= 0.027 - 0.022 * rises
  who.rig.torso.position.y += 0.013 * breath
  who.head.rotation.x += 0.162 - 0.173 * rises
  who.head.rotation.y += 0.055 - 0.181 * rises
  face(who, {
    t: t + 1.15,
    look: 0,
    mouth: mouthAt?.('fugetsu'),
    details: {
      brow: 0.15 + 0.16 * rises,
      frown: 0.24 - 0.06 * rises,
      mouthPress: 0.15 + 0.1 * rises,
      eyeAsymmetry: 0.055 * breath,
    },
  })
  plantSeatedShoes(who)
  for (const i of [0, 1]) {
    const lateral = i ? 1 : -1
    touch(who, i, {
      point: who.root.localToWorld(v(lateral * 0.095, 0.54, 0.29)),
      amount: 0.98,
      fingers: v(-lateral * 0.28, -0.35, 0.89),
      palm: v(0.06, -0.92, 0.15),
      pole: who.root.localToWorld(v(lateral * 0.25, 0.75, 0.06)),
      pose: 'relaxed',
    })
  }
}

type Cast = { mizai: Performer; aide: Performer; fugetsu: Performer }

function frame(t: number, camera: THREE.PerspectiveCamera, { mizai, aide, fugetsu }: Cast) {
  const officer = mizai.head.getWorldPosition(v())
  const assistant = aide.head.getWorldPosition(v())
  camera.up.set(0, 1, 0)
  if (t < 7.5) {
    const focus = officer.lerp(assistant, 0.39).add(v(0, -0.17, 0))
    const track = ease(2.25, 7.17, t)
    camera.position.set(-6.53 + 2.94 * ease(4.71, 7.22, t), 1.63, -9.37 - 0.08 * track)
    camera.lookAt(focus)
    camera.fov = 48 + 14 * arc(t, [3.52, 5.14, 5.65, 7.25])
  } else if (t < 11) {
    const target = officer.lerp(assistant, 0.25).add(v(0, -0.24, 0))
    const turn = ease(8.76, 9.27, t)
    camera.position.set(-6.5 + 1.29 * turn, 1.65, -8.79 - 0.05 * turn)
    camera.lookAt(target)
    camera.fov = 53
  } else if (t < 16.5) {
    const follow = ease(11, 12.86, t)
    camera.position.set(-6.22 + 0.054 * follow, 1.52 + 0.015 * follow, -14.97)
    camera.lookAt(officer.add(v(-0.15, -0.21, 0)))
    camera.fov = 42
  } else {
    stationRevealFrame(t, camera, fugetsu)
    return
  }
  camera.updateProjectionMatrix()
}

export function stationRevealFrame(t: number, camera: THREE.PerspectiveCamera, fugetsu: Performer) {
  const listener = fugetsu.head.getWorldPosition(v())
  const creep = ease(16.5, 20, t)
  camera.up.set(0, 1, 0)
  camera.position.set(-4.97 - 0.14 * creep, 1.23 - 0.03 * creep, -13.51 - 0.13 * creep)
  camera.lookAt(listener.add(v(0.003, -0.084, 0)))
  camera.fov = 36
  camera.updateProjectionMatrix()
}

export function stationStage(animateChair = false) {
  const { root, door } = stationSet(animateChair)
  const path = pathFor(v(door.center[0], 0, door.center[1]))
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x222833)
  const mizai = performer({ id: 'mizaistom-nana', position: path.start.toArray(), heading: 2.3 })
  const aide = performer({ id: 'royal-army-guard', position: path.start.toArray(), heading: 2.3 })
  const fugetsu = performer({
    id: 'prince-fugetsu',
    position: chair.toArray(),
    heading: 0.28,
    pose: 'seated',
    royalCostume: 'fugetsu-night',
  })
  fitShoulders(fugetsu, 0.074)
  fitShoulders(mizai, 0.051)
  dressJacket(fugetsu)
  const ambient = new THREE.HemisphereLight(0xe5e8ec, 0x748097, 1.12)
  const foyer = new THREE.PointLight(0xcddff6, 33, 22, 1.75)
  foyer.position.set(-4.7, 4.0, -7.8)
  const cold = new THREE.PointLight(0xd7e5f9, 13.9, 9, 1.69)
  cold.position.set(-5.33, 2.9, -13.55)
  const warm = new THREE.PointLight(0xe9dbbd, 7.1, 8, 1.67)
  warm.position.set(-3.65, 2.34, -14.1)
  scene.add(root, mizai.root, aide.root, fugetsu.root, ambient, foyer, cold, warm)
  const shades = [floorShade(scene, mizai), floorShade(scene, aide), shoeShades(scene, fugetsu)]
  return { scene, mizai, aide, fugetsu, door, path, shades }
}

type StationView = (
  t: number,
  camera: THREE.PerspectiveCamera,
  stage: ReturnType<typeof stationStage>,
) => void

export function policeStation(
  renderer: THREE.WebGLRenderer,
  camera: THREE.PerspectiveCamera,
  view?: StationView,
) {
  const cast = stationStage()
  const { scene, mizai, aide, fugetsu, door, path } = cast
  return (t: number, mouthAt: MouthAt) => {
    const opening = ease(9.13, 10.42, t)
    for (const leaf of door.leaves)
      leaf.hingeGroup.rotation.y = leaf.baseRotationY + leaf.maxSwing * opening
    mizaistomActs(t, mizai, { path, mouthAt })
    aideActs(t, aide, { path, mouthAt })
    stationFugetsu(t, fugetsu, view ? mouthAt : undefined)
    cast.shades.forEach((place) => place())
    if (view) view(t, camera, cast)
    else frame(t, camera, cast)
    renderer.render(scene, camera)
  }
}

export function holdStationDoor(cast: ReturnType<typeof stationStage>) {
  cast.door.setOpen(true)
  aideActs(20, cast.aide, { path: cast.path, mouthAt: () => undefined })
}

export function stationTitle(image: CanvasRenderingContext2D, t: number, border: number) {
  const onDeck = t < stationStart
  const opacity = onDeck
    ? arc(t, [observationStart, 2.48, 3.55, stationStart])
    : arc(t, [stationStart, 4.15, 5.9, 6.38])
  if (opacity === 0) return
  const { width, height } = image.canvas
  image.save()
  image.globalAlpha = opacity
  image.font = `${Math.round(height * 0.026)}px Georgia, serif`
  image.fillStyle = '#eee4d3'
  image.textAlign = 'center'
  image.textBaseline = 'middle'
  image.fillText(
    onDeck ? 'Tier 3 · Observation Deck' : 'Tier 3 · Central Police Station',
    width / 2,
    border * 0.56,
  )
  image.restore()
}
