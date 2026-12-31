import * as THREE from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { floorOf, theShip } from '../../src/lib/tour/blueprint'
import { EMPTY_WORLD } from '../../src/lib/tour/cast/worldPieces'
import { createDeckMaterials } from '../../src/lib/tour/deckMaterials'
import { KACHO_LIVING, KACHO_PREFIX } from '../../src/lib/tour/kachoView'
import { humanJointSlots } from '@black-whale/scene-kit/tour/humanAnimation'
import { qualityProfile } from '../../src/lib/tour/quality'
import { TierView } from '../../src/lib/tour/TierView'
import { ease, face, fitShoulders, performer, type Performer } from './cast'
import { arc, walk, type MouthAt } from './passage'
import { aimDown, touch } from './wormMotion'
import { compileSignalPulses, keyPressure } from './signalKey'
import { signals } from './studyScore.json'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const desk = v(-6, 0.769, 0.41)
const transmitterMark = v(-5.69, 0.794, 0.29)
const mix = THREE.MathUtils.lerp
const signalPulses = compileSignalPulses(signals)

export function livingRoom(showAdjacent = false) {
  const ship = theShip()
  const { tier } = ship.plans.get('interior-room-1010')!
  const floor = floorOf(ship.spaces.get(KACHO_LIVING)!, tier)
  const materials = createDeckMaterials(THREE, qualityProfile({ tier: 'low', coarse: false }))
  const built = new TierView(THREE, materials).build({
    ship,
    world: EMPTY_WORLD,
    tierId: tier.id,
    reveal: false,
    dustScale: 0,
  })
  const rooms = [KACHO_LIVING]
  if (showAdjacent) rooms.push(KACHO_PREFIX + '-entrance', KACHO_PREFIX + '-servants')
  for (const room of built.rooms) {
    room.mesh.visible = rooms.includes(room.spaceId)
    room.edges.visible = false
    if (room.doors?.children[0]) room.doors.children[0].onBeforeRender = () => {}
  }
  if (built.lampAir) built.lampAir.visible = false
  built.root.position.y = -floor
  return built.root
}

function box(size: THREE.Vector3, color: number, at: THREE.Vector3) {
  const material = new THREE.MeshStandardMaterial({ color, roughness: 0.76 })
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(size.x, size.y, size.z), material)
  mesh.position.copy(at)
  return mesh
}

function book() {
  const root = new THREE.Group()
  root.position.copy(desk)
  root.add(box(v(0.32, 0.012, 0.24), 0x45344a, v(0, 0.006, 0)))
  const page = new THREE.Group()
  page.position.y = 0.026
  const sides = [
    { center: -0.076, parent: root, top: 0.019 },
    { center: 0.076, parent: root, top: 0.019 },
    { center: 0.076, parent: page, top: 0 },
  ]
  for (const { center, parent, top } of sides) {
    parent.add(box(v(0.151, parent === page ? 0.002 : 0.016, 0.229), 0xe8d9bc, v(center, top, 0)))
    for (let row = 0; row < 12; row++) {
      const length = row % 4 === 3 ? 0.071 : 0.107
      const y = parent === page ? 0.0016 : top + 0.0086
      parent.add(
        box(
          v(length, 0.0005, 0.0013),
          0x93816d,
          v(center - 0.054 + length / 2, y, -0.086 + 0.015 * row),
        ),
      )
    }
  }
  root.add(page)
  return { root, page }
}

export function mosquitone() {
  const root = new THREE.Group()
  root.add(box(v(0.083, 0.027, 0.128), 0x2f3331, v()))
  root.add(box(v(0.074, 0.007, 0.115), 0x69665b, v(0, 0.015, 0)))
  const key = box(v(0.035, 0.009, 0.028), 0x383b36, v(-0.014, 0.022, -0.03))
  root.add(key)
  for (const x of [-0.022, -0.011, 0, 0.011, 0.022]) {
    root.add(box(v(0.004, 0.002, 0.037), 0x262b28, v(x, 0.019, 0.022)))
  }
  return { root, key }
}

function kachoActs(t: number, who: Performer, mouthAt: MouthAt) {
  const prompt = arc(t, [11.35, 12.1, 12.87, 13.29])
  const dismiss = arc(t, [15.51, 16.17, 16.99, 17.51])
  who.update(t + 3.2)
  who.rig.figure.rotation.x += 0.155 + 0.022 * dismiss
  seatedAtDesk(who)
  who.head.rotation.x += 0.23 - 0.09 * prompt + 0.05 * dismiss
  who.head.rotation.y += 0.32 * prompt - 0.11 * dismiss
  face(who, {
    t: t + 2.31,
    mouth: mouthAt('kacho'),
    look: 0.55 * prompt,
    details: {
      gazeY: -0.016 + 0.008 * prompt,
      brow: 0.24 + 0.35 * dismiss,
      mouthPress: 0.095 + 0.15 * dismiss,
      browAsymmetry: 0.14 * prompt,
    },
  })
}

function seatedAtDesk(who: Performer) {
  const { knees, feet } = humanJointSlots(who.rig)
  const shoeLevel = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, who.root.rotation.y, 0))
  for (const [index, hip] of who.rig.legs.entries()) {
    const knee = knees[index]!
    const foot = feet[index]!
    const mark = hip.getWorldPosition(v()).add(v(index ? 0.03 : -0.03, 0, 0.38))
    mark.y = 0.49
    aimDown(hip, knee, { to: mark, weight: 1 })
    const ankle = knee.getWorldPosition(v()).add(v(0, 0, 0.018))
    ankle.y = 0.074
    aimDown(knee, foot, { to: ankle, weight: 1 })
    foot.quaternion.copy(
      foot.parent!.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(shoeLevel),
    )
  }
}

function hands(t: number, who: Performer, props: { key: THREE.Mesh; page: THREE.Group }) {
  const turn = ease(5.13, 5.97, t)
  const angle = turn * Math.PI
  const retract = ease(5.83, 6.28, t)
  props.page.rotation.z = angle
  touch(who, 0, {
    point: desk
      .clone()
      .add(
        v(
          0.119 * Math.cos(angle) * (1 - retract) - 0.117 * retract,
          0.04 + 0.114 * Math.sin(angle),
          -0.066,
        ),
      ),
    amount: 1,
    fingers: v(0.11, -0.35, 0.89),
    palm: v(0, -0.96, 0.03),
    pole: v(-6.34, 0.83, 0.04),
    pose: 'book',
  })
  const keying = keyPressure(t, signalPulses)
  props.key.position.y = 0.022 - 0.004 * keying
  touch(who, 1, {
    point: transmitterMark.clone().add(v(0.021, 0.047 - 0.006 * keying, -0.047)),
    amount: 1,
    fingers: v(-0.18, -0.52, 0.77),
    palm: v(-0.22, -0.91, 0.04),
    pole: v(-5.61, 0.83, -0.04),
    pose: 'book',
  })
}

export function melodyDepartureDistance(t: number) {
  return Math.max(0, t - 17.51 - 0.24 * ease(17.51, 18.02, t)) * 0.86
}

function melodyActs(t: number, who: Performer, mouthAt: MouthAt) {
  const hears = arc(t, [7.57, 8.62, 10.32, 11.5])
  const answers = arc(t, [12.9, 13.46, 14.19, 14.75])
  const placesSignal = arc(t, [7.28, 8.01, 8.81, 10.2])
  const turning = ease(17.08, 17.96, t)
  const distance = melodyDepartureDistance(t)
  who.root.position.set(-4.78 + distance * 0.91, 0, 0.84 - distance * 0.41)
  who.root.rotation.y = mix(-2.23, -5.12, turning)
  who.update(t + 2.4)
  walk(who, distance, ease(17.49, 18.09, t))
  who.head.rotation.x += 0.08 - 0.081 * hears - 0.041 * answers
  who.head.rotation.y += 0.13 * hears + 0.105 * answers
  face(who, {
    t: t + 0.65,
    mouth: mouthAt('melody'),
    look: -0.19 + 0.49 * hears,
    details: {
      brow: 0.09 + 0.16 * hears,
      gazeY: -0.008 - 0.012 * placesSignal + 0.013 * hears,
      mouthPress: 0.08,
      eye: 0.97 + 0.16 * placesSignal,
      lift: 0.004 * placesSignal,
    },
  })
}

type Cast = { kacho: Performer; melody: Performer }

function cameraMark(t: number, camera: THREE.PerspectiveCamera, cast: Cast) {
  const kacho = cast.kacho.head.getWorldPosition(v())
  const melody = cast.melody.head.getWorldPosition(v())
  camera.up.set(0, 1, 0)
  if (t < 6.5) {
    const creep = ease(2.56, 6.47, t)
    camera.position.set(-5.28 - 0.12 * creep, 1.24, 1.74 - 0.18 * creep)
    camera.lookAt(kacho.add(v(0.031, -0.244, 0.11)))
    camera.fov = 38
  } else if (t < 11.5) {
    const tilt = ease(7.54, 9.81, t)
    const palm = transmitterMark.clone().add(v(0.025, 0.02, 0))
    camera.position.set(-5.83 - 0.25 * tilt, 1.01 + 0.31 * tilt, 0.79 + 0.17 * tilt)
    camera.lookAt(palm.lerp(melody.add(v(0, -0.107, 0)), tilt))
    camera.fov = mix(27, 32, tilt)
  } else if (t < 15.5) {
    const drift = ease(11.52, 15.47, t)
    camera.position.set(-6.96 - 0.08 * drift, 1.44 + 0.025 * drift, 1.92)
    camera.lookAt(kacho.lerp(melody, 0.52).add(v(0, -0.19, 0)))
    camera.fov = 37
  } else {
    const drift = ease(15.52, 19.93, t)
    camera.position.set(-6.79 - 0.09 * drift, 1.38, 0.37 + 0.045 * drift)
    camera.lookAt(kacho.add(v(0.53 + 0.15 * drift, -0.097, 0.23)))
    camera.fov = 52
  }
  camera.updateProjectionMatrix()
}

type StudyView = (
  t: number,
  camera: THREE.PerspectiveCamera,
  subjects: Cast & {
    book: ReturnType<typeof book>
    transmitter: ReturnType<typeof mosquitone>
    scene: THREE.Scene
  },
) => void

export function study(
  renderer: THREE.WebGLRenderer,
  camera: THREE.PerspectiveCamera,
  view?: StudyView,
) {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x211c20)
  const kacho = performer({
    id: 'prince-kacho',
    position: [-6, 0.225, -0.29],
    heading: 0.06,
    pose: 'seated',
  })
  const melody = performer({ id: 'melody', position: [-4.78, 0, 0.84], heading: -2.23 })
  fitShoulders(kacho, 0.067)
  fitShoulders(melody, 0.045)
  const openBook = book()
  const device = mosquitone()
  device.root.position.copy(transmitterMark)
  device.root.rotation.y = 0.36
  const fill = new THREE.HemisphereLight(0xefdfd2, 0x615c79, 1.28)
  const key = new THREE.PointLight(0xffdfb7, 15, 9, 1.67)
  key.position.set(-5.4, 2.4, 0.84)
  const corridor = new THREE.PointLight(0xbed1eb, 8.7, 9, 1.85)
  corridor.position.set(-2.9, 2.38, -1.5)
  scene.add(livingRoom(), kacho.root, melody.root, openBook.root, device.root, fill, key, corridor)
  const cast = { kacho, melody }
  let lens: { composer: EffectComposer; bokeh: BokehPass } | undefined
  return (t: number, mouthAt: MouthAt) => {
    kachoActs(t, kacho, mouthAt)
    hands(t, kacho, { key: device.key, page: openBook.page })
    melodyActs(t, melody, mouthAt)
    if (view) {
      view(t, camera, { ...cast, book: openBook, transmitter: device, scene })
      renderer.render(scene, camera)
      return
    }
    cameraMark(t, camera, cast)
    if (t < 6.5 || t >= 11.5) {
      renderer.render(scene, camera)
      return
    }
    if (!lens) {
      const composer = new EffectComposer(renderer)
      composer.addPass(new RenderPass(scene, camera))
      const bokeh = new BokehPass(scene, camera, { focus: 1, aperture: 0.01, maxblur: 0.011 })
      composer.addPass(bokeh)
      composer.addPass(new OutputPass())
      lens = { composer, bokeh }
    }
    const far = ease(7.66, 9.53, t)
    const focus = transmitterMark.clone().lerp(melody.head.getWorldPosition(v()), far)
    lens.bokeh.materialBokeh.uniforms.focus.value = focus
      .sub(camera.position)
      .dot(camera.getWorldDirection(v()))
    lens.composer.render()
  }
}
