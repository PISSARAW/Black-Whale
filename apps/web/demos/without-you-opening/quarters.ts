import * as THREE from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { floorOf, theShip } from '../../src/lib/tour/blueprint'
import { EMPTY_WORLD } from '../../src/lib/tour/cast/worldPieces'
import { createDeckMaterials } from '../../src/lib/tour/deckMaterials'
import { FUGETSU_BEDROOM } from '../../src/lib/tour/fugetsuView'
import { humanJointSlots } from '@black-whale/scene-kit/tour/humanAnimation'
import { qualityProfile } from '../../src/lib/tour/quality'
import { TierView } from '../../src/lib/tour/TierView'
import { ease, face, performer, type Performer } from './cast'
import { handAt } from './greeting'
import { arc } from './passage'
import { clockLabels, keepsake } from './photo'
import { aimDown, bareFeet } from './wormMotion'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const roomTier = 'interior-room-1011'

export function bedroom() {
  const ship = theShip()
  const space = ship.spaces.get(FUGETSU_BEDROOM)!
  const tier = ship.plans.get(roomTier)!.tier
  const view = new TierView(
    THREE,
    createDeckMaterials(THREE, qualityProfile({ tier: 'low', coarse: false })),
  )
  const built = view.build({
    ship,
    world: EMPTY_WORLD,
    tierId: roomTier,
    reveal: false,
    dustScale: 0,
  })
  for (const room of built.rooms) {
    room.mesh.visible = room.spaceId === FUGETSU_BEDROOM
    if (room.mesh.visible) room.mesh.name = 'fugetsu-bedroom-shell'
    room.edges.visible = false
    if (room.doors?.children[0]) room.doors.children[0].onBeforeRender = () => {}
  }
  if (built.lampAir) built.lampAir.visible = false
  built.root.position.y = -floorOf(space, tier)
  return built.root
}

function actorWithPhoto(t: number, fugetsu: Performer, photo: THREE.Group) {
  const grip = arc(t, [7.35, 8.62, 10.21, 10.98])
  const falls = ease(12.82, 14.96, t)
  const catchBreath = arc(t, [11.92, 12.56, 12.74, 13.41])
  fugetsu.update(t + 1.2)
  fugetsu.rig.figure.rotation.x += 0.15 + 0.1 * falls - 0.071 * catchBreath
  fugetsu.rig.figure.rotation.z += 0.039 * Math.sin(t * 0.81) + 0.054 * falls
  kneelOnMattress(fugetsu)
  fugetsu.head.rotation.x += 0.26 + 0.06 * falls + 0.059 * grip
  fugetsu.head.rotation.y += 0.17 - 0.13 * falls
  face(fugetsu, {
    t: t + 0.82,
    details: {
      gazeY: -0.009,
      brow: 0.31,
      frown: 0.36 + 0.16 * falls,
      mouthPress: 0.19 + 0.18 * catchBreath,
      tears: 0.39 + 0.56 * ease(10.61, 12.8, t),
    },
  })
  photo.position.copy(
    fugetsu.root.localToWorld(v(0.002, 0.73 - 0.185 * falls + 0.032 * grip, 0.35 - 0.03 * falls)),
  )
  photo.rotation.set(
    -0.81 - 0.31 * falls - 0.11 * grip,
    fugetsu.root.rotation.y + Math.PI,
    0.07 - 0.13 * grip,
    'YXZ',
  )
  for (const side of [-1, 1]) {
    const tear = fugetsu.head.getObjectByName(`expression-tear-${side}`)
    if (!tear) continue
    tear.userData.anchorDepth ??= tear.position.z
    tear.position.z = tear.userData.anchorDepth + 0.012
  }
  holdPhoto(fugetsu, photo, grip)
}

function kneelOnMattress(who: Performer) {
  const { knees, feet } = humanJointSlots(who.rig)
  const facing = who.root.rotation.y
  const back = v(-Math.sin(facing), 0, -Math.cos(facing))
  const footPose = new THREE.Quaternion().setFromEuler(
    new THREE.Euler(0.035, facing + Math.PI, 0, 'YXZ'),
  )
  for (const [index, hip] of who.rig.legs.entries()) {
    const knee = knees[index]!
    const foot = feet[index]!
    const front = hip.getWorldPosition(v()).addScaledVector(back, -0.31 - 0.021 * index)
    front.y = 0.906 + 0.012 * index
    aimDown(hip, knee, { to: front, weight: 1 })
    const ankle = knee.getWorldPosition(v()).addScaledVector(back, 0.38)
    ankle.y = 0.906 - 0.007 * index
    aimDown(knee, foot, { to: ankle, weight: 1 })
    foot.quaternion.copy(
      foot.parent!.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(footPose),
    )
  }
}

function holdPhoto(fugetsu: Performer, photo: THREE.Group, grip: number) {
  for (const index of [0, 1]) {
    const side = index ? -1 : 1
    const at = photo.localToWorld(
      v(side * 0.105, -0.094 + 0.011 * side + 0.017 * grip * index, -0.014),
    )
    const toward = v(-side * 0.6, -0.15, 0.7).applyQuaternion(photo.quaternion)
    const fingers = v(-side * 0.19, 1, 0.08).applyQuaternion(photo.quaternion)
    const pole = fugetsu.root.localToWorld(v(-side * 0.39, 0.23, 0.34))
    const hand = handAt(fugetsu, index, { at, toward, fingers, pole })
    hand?.pose('book', 0.45 + 0.18 * grip * index)
    if (hand) {
      hand.thumb.proximal.rotation.x -= 0.22 + grip * 0.37 * index
      hand.thumb.middle.rotation.x -= 0.15 * grip * index
    }
  }
}

function bedroomFrame(
  t: number,
  camera: THREE.PerspectiveCamera,
  cast: { fugetsu: Performer; photo: THREE.Group },
) {
  const { fugetsu, photo } = cast
  if (t < 7) {
    camera.position.set(-7.33, 2.4, 6.49)
    camera.lookAt(-4.49, 1.21, 8.5)
    camera.fov = 55
  } else if (t < 11.5) {
    camera.position.set(-5.44 - 0.055 * ease(7, 11.5, t), 2.36, 7.87)
    camera.up.copy(v(0, 1, 0).applyQuaternion(photo.quaternion))
    camera.lookAt(photo.position.clone().add(v(-0.025, 0.02, 0)))
    camera.fov = 23
    camera.up.set(0, 1, 0)
  } else if (t < 16) {
    const drift = ease(11.5, 16, t)
    camera.position.set(-4.93 - 0.035 * drift, 1.79, 7.68 + drift * 0.04)
    camera.lookAt(fugetsu.head.getWorldPosition(v()).add(v(0.015, -0.055, 0)))
    camera.fov = 34
  } else {
    camera.position.set(-2.82, 0.99, 8.32)
    camera.lookAt(-3.25, 0.842, 9.113)
    camera.fov = 31
  }
  camera.updateProjectionMatrix()
}

function revisedPhoto(
  t: number,
  camera: THREE.PerspectiveCamera,
  cast: { fugetsu: Performer; photo: THREE.Group },
) {
  const { fugetsu, photo } = cast
  const listens = arc(t, [7.9, 8.48, 9.28, 10.02])
  const letsGo = ease(9.01, 12.51, t)
  fugetsu.head.rotation.x -= 0.28 * listens
  fugetsu.head.rotation.y += 0.43 * listens - 0.17 * letsGo
  fugetsu.rig.figure.rotation.x += 0.115 * letsGo
  photo.position.y -= 0.105 * letsGo
  photo.rotation.x -= 0.42 * letsGo
  holdPhoto(fugetsu, photo, 0.21 + 0.37 * listens)
  const focus = fugetsu.head.getWorldPosition(v())
  if (t < 2.6) {
    const moves = ease(0, 2.9, t)
    camera.position.set(-7.33 + 0.13 * moves, 2.4 - 0.12 * moves, 6.49 + 0.18 * moves)
    camera.lookAt(-4.54 - 0.21 * moves, 1.21 + 0.12 * moves, 8.5)
    camera.fov = 55 - 6 * moves
  } else if (t < 5.12) {
    bedroomFrame(t + 5.1, camera, cast)
  } else {
    const moves = ease(5.1, 12.9, t)
    camera.position.set(-4.93 + 0.28 * moves, 1.87 - 0.16 * moves, 7.64 + 0.07 * moves)
    camera.lookAt(focus.lerp(photo.position, 0.1 + 0.28 * letsGo))
    camera.fov = 38 + 10 * letsGo
  }
  camera.updateProjectionMatrix()
}

export function quarters(
  renderer: THREE.WebGLRenderer,
  camera: THREE.PerspectiveCamera,
  openingRevision = false,
) {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x171b20)
  const room = bedroom()
  const fugetsu = performer({
    id: 'prince-fugetsu',
    position: [-5.91, 0.998, 8.45],
    heading: 2.79,
    pose: 'kneeling',
    royalCostume: 'fugetsu-night',
  })
  bareFeet(fugetsu)
  const guards = [
    performer({ id: 'royal-army-guard', position: [-1.34, 0, 9.14], heading: 3.02 }),
    performer({ id: 'royal-army-guard', position: [-0.56, 0, 8.64], heading: -2.1 }),
  ]
  const photo = keepsake(renderer)
  const labels = clockLabels()
  const inactiveDisplay = new THREE.Mesh(
    new THREE.PlaneGeometry(0.424, 0.155),
    new THREE.MeshLambertMaterial({ color: 0xb7bbab }),
  )
  inactiveDisplay.position.set(-3.25, 0.839, 9.095)
  inactiveDisplay.rotation.y = Math.PI
  // The cabinet body and its trim share a top plane in the walkthrough.
  const tabletop = new THREE.Mesh(
    new THREE.PlaneGeometry(0.838, 0.688),
    new THREE.MeshLambertMaterial({ color: 0x806c54 }),
  )
  tabletop.rotation.x = -Math.PI / 2
  tabletop.position.set(-3.25, 0.701, 9.2)
  const ambient = new THREE.HemisphereLight(0xe1dfd3, 0x596277, 1.13)
  const light = new THREE.PointLight(0xffdfbb, 18, 10, 1.65)
  light.position.set(-4.46, 2.76, 7.23)
  const fill = new THREE.PointLight(0xb5c9e3, 11, 8, 1.63)
  fill.position.set(-2.76, 2.18, 9.28)
  scene.add(
    room,
    fugetsu.root,
    photo,
    labels,
    tabletop,
    inactiveDisplay,
    ambient,
    light,
    fill,
    ...guards.map((g) => g.root),
  )
  let clockLens: EffectComposer | undefined
  return (t: number) => {
    const night = !openingRevision && t >= 16
    inactiveDisplay.visible = !night
    labels.visible = night
    ambient.intensity = night ? 0.77 : 1.13
    light.intensity = night ? 8.1 : 18
    fill.intensity = night ? 11.5 : 11
    for (const [i, guard] of guards.entries()) {
      guard.update(t + 0.57 * i)
      guard.rig.figure.rotation.z += 0.012 * Math.sin(t * 0.89 + i * 1.7)
    }
    actorWithPhoto(openingRevision ? 5.1 + 0.84 * t : t, fugetsu, photo)
    if (openingRevision) revisedPhoto(t, camera, { fugetsu, photo })
    else bedroomFrame(t, camera, { fugetsu, photo })
    if (!night) {
      renderer.render(scene, camera)
      return
    }
    if (!clockLens) {
      clockLens = new EffectComposer(renderer)
      clockLens.addPass(new RenderPass(scene, camera))
      clockLens.addPass(
        new BokehPass(scene, camera, { focus: 0.912, aperture: 0.012, maxblur: 0.008 }),
      )
      clockLens.addPass(new OutputPass())
    }
    clockLens.render()
  }
}
