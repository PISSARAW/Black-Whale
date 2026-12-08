import { groundStride } from './physicalContact'
import * as THREE from 'three'
import { floorOf, theShip } from '../../src/lib/tour/blueprint'
import { EMPTY_WORLD } from '../../src/lib/tour/cast/worldPieces'
import { createDeckMaterials } from '../../src/lib/tour/deckMaterials'
import type { DoorGroupWithAnimators } from '../../src/lib/tour/doorView'
import { FUGETSU_PREFIX } from '../../src/lib/tour/fugetsuView'
import { qualityProfile } from '../../src/lib/tour/quality'
import { TierView } from '../../src/lib/tour/TierView'
import { ease, face, performer, type Performer } from './cast'
import { arc, progress, walk, type MouthAt } from './passage'
import { dressJacket } from './station'
import { touch } from './wormMotion'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const mix = THREE.MathUtils.lerp
const vestibule = FUGETSU_PREFIX + '-entrance'
const living = FUGETSU_PREFIX + '-living'
const hallStart = v(-0.03, 0, -5.34)
const hallEnd = v(-0.018, 0, -2.51)
const daughter = v(-0.022, 0, -2.16)
const motherStart = v(-0.27, 0, -1.21)
const motherHug = v(-0.15, 0, -1.74)

function suite() {
  const ship = theShip()
  const plan = ship.plans.get('interior-room-1011')!
  const floor = floorOf(ship.spaces.get(living)!, plan.tier)
  const view = new TierView(
    THREE,
    createDeckMaterials(THREE, qualityProfile({ tier: 'low', coarse: false })),
  )
  const built = view.build({
    ship,
    world: EMPTY_WORLD,
    tierId: plan.tier.id,
    reveal: false,
    dustScale: 0,
  })
  const visible = [vestibule, living, FUGETSU_PREFIX + '-servants', FUGETSU_PREFIX + '-dining']
  for (const room of built.rooms) {
    room.mesh.visible = visible.includes(room.spaceId)
    room.edges.visible = false
    if (room.doors?.children[0]) room.doors.children[0].onBeforeRender = () => {}
  }
  const room = built.rooms.find(({ spaceId }) => spaceId === vestibule)!
  const hinges = (room.doors as DoorGroupWithAnimators | undefined)?.animatedDoors ?? []
  const door = hinges.find(
    ({ center }) => Math.abs(center[0]) < 0.06 && Math.abs(center[1] + 3) < 0.35,
  )
  if (!door) throw Error('Missing the Room 1011 vestibule door')
  if (built.lampAir) built.lampAir.visible = false
  built.root.position.y = -floor
  return { root: built.root, door }
}

type Cast = {
  fugetsu: Performer
  seiko: Performer
  mizai: Performer
  escort: Performer
  kaiser: Performer
}

function steps(t: number, who: Performer, stage: { arrive: number; welcome: number }) {
  const { arrive, welcome } = stage
  const intoHug = ease(10.39, 11.67, t)
  const shift = ease(14.54, 15.84, t)
  who.root.position.copy(hallStart).lerp(hallEnd, arrive).lerp(daughter, intoHug)
  who.root.position.add(v(0.047 * shift, 0, 0.065 * shift))
  who.root.rotation.y = -0.06 - 0.16 * intoHug + 0.97 * shift
  walk(who, 2.83 * arrive + 0.34 * intoHug, arc(t, [6.75, 7.22, 10.72, 11.77]))
  who.rig.figure.rotation.x += 0.095 * welcome
  who.rig.figure.rotation.z += 0.035 * welcome
}

function returning(t: number, { fugetsu, seiko, mizai, escort }: Cast) {
  const arrive = progress(t, [6.68, 10.89, 0.46])
  const welcome = arc(t, [10.97, 11.86, 13.82, 15.13])
  const relief = ease(17.09, 18.79, t)
  const separating = ease(14.1, 15.65, t)
  fugetsu.update(t + 4.2)
  steps(t, fugetsu, { arrive, welcome })
  fugetsu.head.rotation.y += 0.26 * welcome + 0.11 * relief
  fugetsu.head.rotation.x += 0.14 - 0.12 * relief - 0.085 * welcome
  face(fugetsu, {
    t: t + 0.43,
    look: 0.18 * relief,
    smile: 0.055 * welcome,
    details: { brow: 0.17 - 0.05 * welcome + 0.1 * relief, mouthPress: 0.13 - 0.07 * welcome },
  })

  seiko.update(t + 5.5)
  const comes = ease(10.35, 11.82, t)
  seiko.root.position
    .copy(motherStart)
    .lerp(motherHug, comes)
    .add(v(-0.34 * separating, 0, 0.12 * separating))
  seiko.root.rotation.y = Math.PI - 0.35 * comes - 1.02 * separating
  walk(
    seiko,
    0.49 * comes + 0.36 * separating,
    arc(t, [10.33, 10.74, 11.52, 11.94]) + arc(t, [14.09, 14.5, 15.18, 15.72]),
  )
  seiko.rig.figure.rotation.x += 0.13 * welcome
  seiko.rig.figure.rotation.z -= 0.048 * welcome
  seiko.head.rotation.x += 0.07 + 0.07 * welcome
  seiko.head.rotation.z -= 0.09 * welcome
  face(seiko, { t: t + 0.17, smile: 0.19 * welcome, details: { brow: 0.08, mouthPress: 0.095 } })

  for (const [i, who] of [mizai, escort].entries()) {
    const leg = progress(t, [6.78 + 0.1 * i, 10.92 + 0.1 * i, 0.51])
    who.update(t + 3.77 + i * 1.13)
    who.root.position
      .copy(hallStart)
      .lerp(hallEnd, leg)
      .add(v(i ? 0.83 : -0.71, 0, i ? -0.81 : -0.7))
    who.root.rotation.y = i ? -0.12 : 0.11
    const pace = arc(t, [6.73 + i * .13, 7.29 + i * .13, 10.42, 11.10])
    walk(who, 2.83 * leg + .35 * i + .16, pace)
    const letsHerGo = arc(t, [10.26, 11.05, 12.14, 13.53])
    who.rig.torso.rotation.y -= .08 * letsHerGo
    who.head.rotation.y -= .28 * letsHerGo
    who.head.rotation.x += .065 * pace + .10 * letsHerGo
    groundStride(who)
  }
}

function embrace(t: number, { fugetsu, seiko }: Cast) {
  const reach = arc(t, [10.61, 11.87, 13.76, 14.97])
  const returns = arc(t, [11.13, 12.23, 13.64, 14.89])
  const shoulder = ease(14.27, 15.35, t)
  for (const i of [0, 1]) {
    const side = i ? -1 : 1
    const back = fugetsu.root.localToWorld(v(side * 0.135, i ? 1.11 : 1.27, -0.13))
    const stays = fugetsu.rig.arms[0].getWorldPosition(v()).add(v(-0.04, 0.038, 0.02))
    const facing = i ? v(-side * 0.8, -0.37, 0.36) : v(-0.64 + 1.36 * shoulder, -0.38, 0.34 - 0.45 * shoulder)
    const point = i ? back : back.lerp(stays, shoulder)
    touch(seiko, i, {
      point: point.addScaledVector(facing, -0.04),
      amount: i ? reach : Math.max(reach, shoulder),
      fingers: facing,
      palm: i ? v(0.08, -0.12, 0.99) : v(0.08, -0.18 - 0.65 * shoulder, 0.92 - 0.71 * shoulder),
      pole: seiko.root.localToWorld(v(-side * 0.43, 0.86, 0.37)),
      pose: 'relaxed',
    })
    touch(fugetsu, i, {
      point: seiko.root.localToWorld(v(side * 0.166, i ? 1.01 : 0.92, -0.132)),
      amount: 0.99 * returns,
      fingers: v(side * 0.61, -0.38, -0.62),
      palm: v(-side * 0.12, -0.2, -0.98),
      pole: fugetsu.root.localToWorld(v(-side * 0.43, 0.76, 0.3)),
      pose: 'relaxed',
    })
  }
}

function kaiserActs(t: number, who: Performer, mouthAt: MouthAt) {
  const explains = arc(t, [14.8, 15.72, 18.69, 19.63])
  who.update(t + 7.0)
  who.head.rotation.x += 0.085 + 0.074 * explains
  who.rig.figure.rotation.z += 0.022 * explains
  face(who, {
    t: t + 0.07,
    mouth: mouthAt('kaiser'),
    details: { brow: 0.11, gazeY: -0.01 * explains, mouthPress: 0.07 },
  })
}

export function roomReturnFrame(
  t: number,
  camera: THREE.PerspectiveCamera,
  { fugetsu, seiko, kaiser }: Cast,
) {
  camera.up.set(0, 1, 0)
  const f = fugetsu.head.getWorldPosition(v())
  const s = seiko.head.getWorldPosition(v())
  if (t < 10.75) {
    camera.position.set(0.21, 1.43, fugetsu.root.position.z - 1.93)
    camera.lookAt(v(-0.08, 1.04, Math.min(-2.2, fugetsu.root.position.z + 1.53)))
    camera.fov = 55
  } else if (t < 15) {
    const approach = ease(10.75, 14.8, t)
    camera.position.set(1.14 - 0.07 * approach, 1.51, 0.18 - 0.15 * approach)
    camera.lookAt(f.lerp(s, 0.47).add(v(-0.015, -0.25, 0)))
    camera.fov = 34 + 4 * ease(13.77, 15, t)
  } else {
    const k = kaiser.head.getWorldPosition(v())
    camera.position.set(-1.45, 1.54, 0.91)
    camera.lookAt(k.lerp(f, 0.35).add(v(-0.03, -0.23, -0.065)))
    camera.fov = 43
  }
  camera.updateProjectionMatrix()
}

export function roomReturnStage() {
  const { root, door } = suite()
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x272630)
  const fugetsu = performer({
    id: 'prince-fugetsu',
    position: hallStart.toArray(),
    royalCostume: 'fugetsu-night',
  })
  dressJacket(fugetsu)
  const seiko = performer({
    id: 'seiko-hui-guo-rou',
    position: motherStart.toArray(),
    heading: Math.PI,
  })
  const mizai = performer({ id: 'mizaistom-nana', position: hallStart.toArray() })
  const escort = performer({ id: 'royal-army-guard', position: hallStart.toArray() })
  const kaiser = performer({ id: 'kaiser', position: [1.22, 0, -0.98], heading: -2.18 })
  const fill = new THREE.HemisphereLight(0xe6e0d0, 0x686a81, 1.31)
  const welcome = new THREE.PointLight(0xffdfb4, 15, 10, 1.64)
  welcome.position.set(-1.95, 2.57, -0.32)
  const hall = new THREE.PointLight(0xbdcce5, 13.5, 10, 1.64)
  hall.position.set(0.44, 2.55, -5.21)
  scene.add(
    root,
    fugetsu.root,
    seiko.root,
    mizai.root,
    escort.root,
    kaiser.root,
    fill,
    welcome,
    hall,
  )
  return { scene, door, cast: { fugetsu, seiko, mizai, escort, kaiser } }
}

export function poseRoomReturn(
  t: number,
  stage: ReturnType<typeof roomReturnStage>,
  mouthAt: MouthAt,
) {
  const { door, cast } = stage
  const open = ease(8.56, 9.77, t)
  for (const leaf of door.leaves)
    leaf.hingeGroup.rotation.y = leaf.baseRotationY + leaf.maxSwing * open
  returning(t, cast)
  embrace(t, cast)
  kaiserActs(t, cast.kaiser, mouthAt)
}

export function roomReturn(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const stage = roomReturnStage()
  return (t: number, mouthAt: MouthAt) => {
    poseRoomReturn(t, stage, mouthAt)
    roomReturnFrame(t, camera, stage.cast)
    renderer.render(stage.scene, camera)
  }
}
