import * as THREE from 'three'
import { floorOf, theShip } from '../../src/lib/tour/blueprint'
import { EMPTY_WORLD } from '../../src/lib/tour/cast/worldPieces'
import { createDeckMaterials } from '../../src/lib/tour/deckMaterials'
import { qualityProfile } from '../../src/lib/tour/quality'
import { TierView } from '../../src/lib/tour/TierView'
import type { DoorGroupWithAnimators } from '../../src/lib/tour/doorView'
import { ApartmentSurface } from '../../src/lib/tour/apartmentDetailSurface'
import { BanquetDetailBuilder } from '../../src/lib/tour/banquetDetailBuilder'
import { canopy, princeBedPalette } from '../../src/lib/tour/princeBedroomBed'
import { KACHO_PREFIX } from '../../src/lib/tour/kachoView'
import { ease, face, fitShoulders, performer, type Performer } from './cast'
import { arc } from './passage'
import { touch } from './wormMotion'
import { keepsake } from './photo'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const BED = `${KACHO_PREFIX}-bedroom`

export function kachoRoom(includeLiving: boolean) {
  const ship = theShip()
  const plan = ship.plans.get('interior-room-1010')!
  const level = floorOf(ship.spaces.get(BED)!, plan.tier)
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
  for (const room of built.rooms) {
    room.mesh.visible =
      room.spaceId === BED || (includeLiving && room.spaceId === KACHO_PREFIX + '-living')
    room.edges.visible = false
    if (room.doors?.children[0]) room.doors.children[0].onBeforeRender = () => {}
    if (includeLiving && room.mesh.visible && room.doors) {
      const hinges = (room.doors as DoorGroupWithAnimators).animatedDoors ?? []
      hinges.find((door) => Math.abs(door.center[1] - 5.7) < 0.02)?.setOpen(true)
    }
  }
  if (built.lampAir) built.lampAir.visible = false
  const bedDef = plan.structures.find(({ id }) => id === `${BED}-bed-01`)!
  const additions = new BanquetDetailBuilder(THREE)
  canopy(new ApartmentSurface(additions, bedDef, level), princeBedPalette(bedDef.id)!)
  built.root.add(additions.finish('kacho-bed-canopy'))
  built.root.position.y = -level
  return built.root
}

function nightwear(who: Performer) {
  const palette = new Map([
    [0x8c3a52, 0xd2b8ae],
    [0x5f2739, 0xc9bba4],
    [0xd8a2b4, 0xe9d8c1],
  ])
  who.root.traverse((part) => {
    if (part.name === 'kacho-ceremonial-necklace' || part.name === 'kacho-chest-ribbon')
      part.visible = false
    if (!(part instanceof THREE.Mesh && part.material instanceof THREE.MeshBasicMaterial)) return
    const shade = palette.get(part.material.color.getHex())
    if (shade === undefined) return
    part.material = part.material.clone()
    part.material.color.setHex(shade)
  })
}

function album(renderer: THREE.WebGLRenderer) {
  const root = new THREE.Group()
  const cover = new THREE.MeshBasicMaterial({ color: 0x574838 })
  const paper = new THREE.MeshBasicMaterial({ color: 0xdaceb8 })
  for (const side of [-1, 1]) {
    const leaf = new THREE.Group()
    leaf.rotation.y = side * 0.16
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.152, 0.202, 0.012), cover)
    const page = new THREE.Mesh(new THREE.BoxGeometry(0.136, 0.186, 0.008), paper)
    board.position.x = side * 0.073
    page.position.set(side * 0.073, 0, 0.009)
    leaf.add(board, page)
    root.add(leaf)
  }
  const print = keepsake(renderer)
  print.scale.setScalar(0.5)
  print.position.set(0.07, 0.001, 0.025)
  print.rotation.y = 0.12
  root.add(print)
  return root
}

function quilt() {
  const geometry = new THREE.PlaneGeometry(0.78, 1.11, 33, 36).rotateX(-Math.PI / 2)
  const mesh = new THREE.Mesh(
    geometry,
    new THREE.MeshLambertMaterial({
      color: 0xc2b8a1,
      side: THREE.DoubleSide,
    }),
  )
  mesh.position.set(-8.96, 0.564, 7.47)
  const positions = geometry.getAttribute('position')
  const smooth = (t: number, squeeze = 0) => {
    const swell = arc(t, [13.23, 14.87, 15.2, 15.93])
    const holds = ease(14.05, 15.02, t)
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i),
        z = positions.getZ(i)
      const mound = Math.exp(-(x ** 2) / 0.043 - (z + 0.37) ** 2 / 0.054)
      const folds = 0.018 * Math.sin(x * 22 + z * 9) * Math.sin(z * 11)
      const foldInHand = Math.exp(-((x + 0.31) ** 2) / 0.009 - (z + 0.5) ** 2 / 0.016)
      positions.setY(
        i,
        0.019 + folds + mound * (0.28 * swell + 0.09 * holds) + 0.115 * squeeze * foldInHand,
      )
    }
    positions.needsUpdate = true
    geometry.computeVertexNormals()
  }
  return { mesh, smooth }
}

function holdAlbum(t: number, who: Performer, book: THREE.Group) {
  const shock = arc(t, [14.38, 14.83, 15.12, 15.67])
  const lowers = ease(14.5, 16.72, t)
  book.position.copy(who.root.localToWorld(v(0.006, 0.49 - 0.17 * lowers, 0.36 - 0.075 * shock)))
  book.rotation.set(-0.77 - 0.43 * lowers, who.root.rotation.y + Math.PI, -0.16 * shock, 'YXZ')
  const grip = 1 - ease(15.86, 16.38, t)
  for (const i of [0, 1]) {
    const side = i ? -1 : 1
    touch(who, i, {
      point: book.localToWorld(v(side * 0.137, -0.076, -0.041)),
      amount: i ? grip : 1,
      fingers: v(0, 1, 0).applyQuaternion(book.quaternion),
      palm: v(-side * 0.5, 0.1, 0.9).applyQuaternion(book.quaternion),
      pole: who.root.localToWorld(v(-side * 0.32, 0.58, 0.1)),
      pose: 'book',
    })
  }
}

export function playKacho(t: number, who: Performer, book: THREE.Group) {
  const catches = arc(t, [14.36, 14.82, 15.07, 15.95])
  const sees = ease(14.25, 15.68, t)
  const hush = arc(t, [15.79, 16.84, 18.31, 19.25])
  const down = ease(18.36, 19.51, t)
  who.update(t + 9)
  who.root.rotation.y = 0.44 + 0.35 * sees
  who.rig.figure.rotation.x += 0.13 - 0.31 * catches + 0.045 * hush
  who.rig.figure.rotation.z += -0.11 * catches
  who.head.rotation.x += 0.25 + 0.12 * sees - 0.32 * catches
  who.head.rotation.y -= 0.11 * sees
  face(who, {
    t: t + 2.34,
    details: {
      brow: 0.27 - 0.53 * catches,
      lift: 0.009 * catches,
      sweat: 0.67 * catches,
      eye: 0.91 + 0.29 * catches,
      jaw: 0.1 * catches,
      gazeY: -0.012,
      mouthPress: 0.34 * hush,
      tears: 0.72 - 0.25 * sees,
    },
  })
  holdAlbum(t, who, book)
  const at = who.head.localToWorld(
    v(0.052 + 0.14 * down, -0.151 - 0.26 * down, 0.163 + 0.07 * down),
  )
  const that = arc(t, [16.04, 16.72, 19.0, 19.9])
  touch(who, 1, {
    point: at,
    amount: that,
    fingers: v(0.1 + 0.35 * down, 1 - 0.92 * down, -0.42 * down),
    palm: v(-0.55, -0.4 * down, 0.7),
    pole: who.root.localToWorld(v(0.42, 0.57, 0.08)),
    pose: 'point',
  })
}

export function playFugetsu(t: number, who: Performer) {
  who.update(t + 25)
  const shows = ease(13.88, 15.15, t)
  const still = ease(16.61, 17.28, t)
  const hides = ease(18.67, 19.76, t)
  who.root.position.set(-8.89 - 0.057 * shows, 0, 7.09 - 0.011 * shows)
  who.root.rotation.y = -2.1 - 0.12 * still
  who.rig.figure.rotation.x += 0.032 * shows
  who.head.rotation.x -= 0.11 * shows - 0.12 * hides
  who.head.rotation.z += 0.037 * Math.sin(t * 1.7) * (1 - still)
  who.root.position.y += 0.31 + 0.665 * shows - 0.064 * hides - who.head.getWorldPosition(v()).y
  who.root.visible = t >= 13.85
  for (const [index, side] of [
    [0, -1],
    [1, 1],
  ] as const) {
    touch(who, index, {
      point: v(-9.01 + side * 0.15, 0.836, 7.25),
      amount: 0.9 * shows * (1 - hides),
      fingers: v(0, -0.71, 0.71),
      palm: v(0, -0.94, -0.34),
      pole: v(-9.03 + side * 0.33, 0.53, 7.04),
      pose: 'book',
    })
  }
  face(who, {
    t: t + 2.05,
    details: {
      eye: 0.9 + 0.14 * shows - 0.13 * still,
      brow: 0.1 + 0.19 * still,
      sweat: 0.37 * still,
      jaw: 0.068 * shows * (1 - still),
      gazeY: 0.012,
      mouthPress: 0.34 * still,
    },
  })
}

function positionCamera(
  t: number,
  cam: THREE.PerspectiveCamera,
  cast: { kacho: Performer; fugetsu: Performer },
) {
  const kachoHead = cast.kacho.head.getWorldPosition(v())
  const f = cast.fugetsu.head.getWorldPosition(v())
  const lean = ease(12.5, 16, t)
  cam.up.set(0, 1, 0)
  if (t < 16) {
    cam.position.set(-8.01 - 0.07 * lean, 1.24, 7.53 - 0.06 * lean)
    cam.lookAt(
      kachoHead
        .clone()
        .lerp(v(-8.95, 0.91, 7.06), 0.43)
        .add(v(0, -0.12, 0)),
    )
    cam.fov = 50
  } else {
    const close = ease(16.02, 19.9, t)
    cam.position.set(-10.17 + 0.048 * close, 1.33, 8.12 - 0.068 * close)
    cam.lookAt(
      kachoHead
        .clone()
        .lerp(f, 0.48)
        .add(v(0, -0.033, 0)),
    )
    cam.fov = 53
  }
  cam.updateProjectionMatrix()
}

export function kachoStage(renderer: THREE.WebGLRenderer, includeLiving = false) {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x211820)
  const kacho = performer({
    id: 'prince-kacho',
    position: [-9.66, 0.49, 6.48],
    heading: 0.44,
    pose: 'seated',
  })
  const fugetsu = performer({
    id: 'prince-fugetsu',
    position: [-8.89, 0, 7.09],
    heading: -2.1,
    royalCostume: 'fugetsu-night',
  })
  nightwear(kacho)
  fitShoulders(kacho, 0.07)
  const book = album(renderer)
  const cover = quilt()
  const lamp = new THREE.PointLight(0xffcf98, 5.65, 5.5, 1.55)
  const fill = new THREE.PointLight(0xa1aecf, 2.45, 5, 1.6)
  lamp.position.set(-8.38, 1.73, 6.53)
  fill.position.set(-9.94, 1.88, 7.81)
  scene.add(
    kachoRoom(includeLiving),
    cover.mesh,
    book,
    kacho.root,
    fugetsu.root,
    lamp,
    fill,
    new THREE.HemisphereLight(0xe9dcca, 0x615568, 1.0),
  )
  return { scene, kacho, fugetsu, book, cover }
}

export function kachoArrival(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const { scene, kacho, fugetsu, book, cover } = kachoStage(renderer)
  return (t: number) => {
    playKacho(t, kacho, book)
    playFugetsu(t, fugetsu)
    cover.smooth(t)
    positionCamera(t, camera, { kacho, fugetsu })
    renderer.render(scene, camera)
  }
}
