import * as THREE from 'three'
import { ease, face, performer, type Performer } from './cast'
import { arc, walk, type MouthAt } from './passage'
import { kachoStage, playFugetsu, playKacho } from './kachoArrival'
import { touch } from './wormMotion'
import { nenExchange } from './nenExchange'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
type GuardCast = { melody: Performer; keeney: Performer }
type WaitingCast = GuardCast & { kacho: Performer; fugetsu: Performer }

function canopyCurtain() {
  const geometry = new THREE.PlaneGeometry(1.65, 1.92, 74, 28)
  const vertices = geometry.getAttribute('position')
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i)
    const y = vertices.getY(i)
    const hang = Math.sin(x * 34) + 0.32 * Math.cos(x * 71)
    vertices.setZ(i, 0.034 * hang * (0.63 + (0.96 - y) * 0.17))
    vertices.setY(i, y + (0.018 * Math.sin(x * 19) * (0.96 - y)) / 1.92)
  }
  geometry.computeVertexNormals()
  const fabric = new THREE.MeshLambertMaterial({
    color: 0x786e56,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.77,
    depthWrite: false,
  })
  const cloth = new THREE.Mesh(geometry, fabric)
  cloth.position.set(-8.34, 1.439, 7.17)
  cloth.rotation.y = Math.PI / 2
  cloth.renderOrder = 3
  return cloth
}

function waiting(t: number, cast: GuardCast) {
  const { melody, keeney } = cast
  const walkTo = ease(4.85, 7.67, t)
  const pause = arc(t, [0.18, 0.66, 1.89, 2.66])
  const toKeeney = arc(t, [3.44, 4.35, 5.3, 6.09])
  const ready = arc(t, [4.43, 4.83, 5.01, 5.5])
  melody.root.position.set(3.03 + 0.17 * walkTo, 0, 3.54 + 1.38 * walkTo)
  melody.root.rotation.y = 0.15 - 0.24 * toKeeney
  keeney.root.position.set(2.06 + 0.63 * walkTo, 0, 3.19 + 1.5 * walkTo)
  keeney.root.rotation.y = 0.38 + 0.43 * toKeeney - 0.31 * walkTo
  const walking = arc(t, [4.93, 5.31, 7.21, 7.69])
  walk(melody, 1.42 * walkTo, walking)
  walk(keeney, 1.59 * walkTo + 0.06, walking)
  melody.head.rotation.y += 0.19 * pause - 0.52 * toKeeney
  melody.head.rotation.x -= 0.065 * pause + 0.046 * ready
  melody.rig.figure.rotation.z += 0.037 * ready
  melody.rig.torso.position.y -= 0.009 * pause
  keeney.head.rotation.y += 0.24 * toKeeney
  keeney.head.rotation.x += 0.068 * arc(t, [3.52, 3.76, 3.97, 4.33])
}

function atCanopy(t: number, cast: GuardCast) {
  const { melody, keeney } = cast
  const steps = ease(7.5, 9.46, t)
  const alert = arc(t, [8.05, 8.56, 9.44, 10.7])
  const quiet = ease(16.0, 18.9, t)
  melody.root.position.set(-6.13 - 1.15 * steps, 0, 7.44 - 0.18 * steps)
  melody.root.rotation.y = -1.7 - 0.13 * steps
  keeney.root.position.set(-5.63 - 1.18 * steps, 0, 7.96)
  keeney.root.rotation.y = -1.78
  const blur = arc(t, [7.45, 7.75, 8.97, 9.5])
  walk(melody, 1.17 * steps, blur)
  walk(keeney, 1.18 * steps + 0.09, blur)
  melody.head.rotation.x -= 0.084 * alert
  melody.head.rotation.y -= 0.1 * alert + 0.17 * quiet
  melody.rig.figure.rotation.x += 0.03 * alert
  melody.rig.figure.rotation.z -= 0.018 * quiet
  keeney.head.rotation.x -= 0.05 * alert
  keeney.head.rotation.y += 0.14 * alert
}

function guards(t: number, cast: GuardCast, mouthAt: MouthAt) {
  const { melody, keeney } = cast
  melody.update(t + 20.4)
  keeney.update(t + 3.1)
  if (t < 7.5) waiting(t, cast)
  else atCanopy(t, cast)
  const strained = arc(t, [0.21, 0.54, 2.48, 3.39])
  face(melody, {
    t: t + 0.36,
    look: strained * 0.68 - 0.27,
    mouth: mouthAt('melody'),
    details: {
      brow: 0.25 * strained,
      eye: 1 + 0.21 * strained,
      lift: 0.008 * strained,
      frown: 0.13,
      mouthPress: 0.12,
    },
  })
  const checksMelody = arc(t, [2.78, 3.64, 4.77, 5.85])
  face(keeney, {
    t: t + 1.21,
    look: 0.19 + 0.52 * checksMelody,
    mouth: mouthAt('keeney'),
    details: { brow: 0.23 + 0.2 * checksMelody, mouthPress: 0.13 },
  })
}

function hiddenSisters(t: number, cast: WaitingCast, mouthAt: MouthAt) {
  const { kacho, fugetsu } = cast
  const barrier = ease(0.4, 4.9, t)
  const steadies = arc(t, [7.2, 8.47, 9.01, 11.72])
  const checks = arc(t, [11.49, 11.78, 11.92, 12.29])
  const brittle = ease(16.15, 17.12, t)
  kacho.rig.figure.rotation.x -= 0.105 * steadies - 0.025 * brittle
  kacho.root.rotation.y += 0.59 * barrier - checks * 0.35
  kacho.head.rotation.y += 0.26 * barrier - checks * 0.35
  kacho.head.rotation.x -= 0.25 * barrier - 0.23 * checks
  face(kacho, {
    t: t + 22.34,
    look: -0.3 * checks,
    mouth: mouthAt('kacho'),
    details: {
      tears: 0.44 - 0.31 * barrier,
      brow: 0.3 - 0.18 * steadies + 0.29 * brittle,
      sweat: 0.53 * checks,
      gazeY: -0.008 * checks,
      mouthPress: 0.38 * brittle,
    },
  })
  const answer = arc(t, [11.48, 12.06, 12.43, 13.05])
  touch(kacho, 1, {
    point: kacho.root.localToWorld(v(0.25, 0.15 + 0.14 * answer, 0.43)),
    amount: 0.82 * barrier,
    palm: v(0.1, -0.96, 0.17),
    fingers: v(0.63, -0.25 + 0.18 * answer, 0.71),
    pole: kacho.root.localToWorld(v(0.45, 0.37, 0.23)),
  })
  const cover = ease(0.0, 2.9, t)
  fugetsu.root.position.y -= 0.194 * cover
  fugetsu.head.rotation.x += 0.17 * cover
  fugetsu.root.visible = t < 7.5 || (t >= 11.5 && t < 16)
}

function aim(t: number, camera: THREE.PerspectiveCamera, cast: WaitingCast) {
  const m = cast.melody.head.getWorldPosition(v())
  const k = cast.kacho.head.getWorldPosition(v())
  camera.up.set(0, 1, 0)
  if (t < 3.5) {
    const draw = ease(0.12, 3.49, t)
    camera.position.set(3.54 - 0.12 * draw, 1.28, 4.5 - 0.14 * draw)
    camera.lookAt(m.clone().add(v(0.006, -0.037, 0)))
    camera.fov = 32
  } else if (t < 7.5) {
    const companion = cast.keeney.head.getWorldPosition(v())
    const together = m.clone().lerp(companion, 0.49)
    camera.position.set(3.64, 1.49, 4.74 + 0.84 * ease(4.85, 7.42, t))
    camera.lookAt(together.add(v(0.047, -0.22, 0)))
    camera.fov = 58
  } else if (t < 11.5) {
    camera.position.copy(m.clone().add(v(1.3, 0.25, 0.44)))
    camera.lookAt(k.clone().lerp(v(-8.1, 1.0, 7.21), 0.38))
    camera.fov = 49
  } else if (t < 16) {
    camera.position.set(-8.56, 1.24, 7.83)
    camera.lookAt(
      k
        .clone()
        .lerp(v(-8.94, 0.75, 7.08), 0.5)
        .add(v(0, -0.064, 0)),
    )
    camera.fov = 66
  } else if (t >= 16.29 && t < 20) {
    camera.position.set(-8.56, 1.33, 7.83)
    camera.lookAt(k.clone().add(v(0.012, -0.1, 0)))
    camera.fov = 32
  } else {
    const drift = ease(16.13, 20, t)
    camera.position.set(-7.99 + 0.08 * drift, 1.32, 7.62 - 0.14 * drift)
    camera.lookAt(m.clone().add(v(0.004, -0.032, 0.018)))
    camera.fov = 36
  }
  camera.updateProjectionMatrix()
}

export function heartbeatScene(
  renderer: THREE.WebGLRenderer,
  camera: THREE.PerspectiveCamera,
  followUp = false,
) {
  const { scene, kacho, fugetsu, book, cover } = kachoStage(renderer, true)
  const melody = performer({ id: 'melody', position: [3.03, 0, 4.55], heading: 0.15 })
  const keeney = performer({ id: 'keeney', position: [2.06, 0, 4.21], heading: 0.38 })
  const curtains = canopyCurtain()
  const roomLight = new THREE.PointLight(0xd4bad1, 15, 10, 1.59)
  roomLight.position.set(3.71, 2.78, 4.09)
  const faint = new THREE.PointLight(0x93a7c4, 9, 7.5, 1.6)
  faint.position.set(-6.32, 2.68, 8.14)
  scene.add(melody.root, keeney.root, curtains, roomLight, faint)
  if (followUp) {
    // The native cabinet top and trim are coplanar in this camera's grazing view.
    const surface = new THREE.Mesh(
      new THREE.PlaneGeometry(0.638, 0.638),
      new THREE.MeshLambertMaterial({ color: 0x806c54 }),
    )
    surface.rotation.x = -Math.PI / 2
    surface.position.set(-7.7, 0.551, 6.35)
    scene.add(surface)
  }
  const curtainAngle = Math.PI / 2
  return (elapsed: number, mouthAt: MouthAt) => {
    const t = elapsed + (followUp ? 20 : 0)
    playKacho(20 + t, kacho, book)
    playFugetsu(20 + t, fugetsu)
    const tug = followUp ? arc(elapsed, [7.83, 8.66, 11.58, 14.52]) : 0
    cover.smooth(20 + t, tug)
    guards(t, { melody, keeney }, mouthAt)
    const cast = { melody, keeney, kacho, fugetsu }
    hiddenSisters(t, cast, mouthAt)
    curtains.visible = t >= 7.5 && (t < 11.5 || (t >= 16 && t < 16.29) || t >= 20)
    curtains.rotation.y = curtainAngle + 0.013 * Math.sin(t * 1.08)
    aim(t, camera, cast)
    if (followUp) {
      curtains.visible = elapsed < 8 || elapsed >= 16.5
      nenExchange(elapsed, { camera, cast, mouthAt })
    }
    renderer.render(scene, camera)
  }
}
