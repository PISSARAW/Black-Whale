import * as T from 'three'
import { openSea } from '$lib/voyage/water'
import { OBSERVATION_DECK } from '$lib/tour/observationDeckView'
import { surfaces } from '../fighting-tserriednich-hisoka/stage'
import { box } from '../succession-opening/stage'
import { fluteProp } from '../succession-opening/onirique/arrowConcert'
import { cast, ease, framed, metal, tube } from '../succession-opening/onirique/sets'
import { lamp, reach, stroll } from './acting'

export function bay() {
  const scene = new T.Scene()
  scene.background = new T.Color(0x1b2b47)
  scene.fog = new T.FogExp2(0x192a42, 0.012)
  const deck = surfaces(OBSERVATION_DECK, [-153, 0, 0])
  const glazing = new T.Plane(new T.Vector3(1, 0, 0), 1.27)
  deck.traverse((part) => {
    if (!(part instanceof T.Mesh)) return
    const base = part.material
    if (Array.isArray(base)) return
    part.material = base.clone()
    part.material.clippingPlanes = [glazing]
  })
  scene.add(deck, new T.HemisphereLight(0xb1c3e3, 0x56434e, 0.83))
  const phase = { value: 0 }
  const sea = openSea(phase, {
    span: 310,
    segments: 92,
    waveScale: { value: 0.46 },
    wakeScale: { value: 0 },
    daylight: { value: 0.02 },
    palette: {
      horizon: { value: new T.Color(0x263e62) },
      air: { value: new T.Color(0x172942) },
      water: { value: new T.Color(0x13263e) },
      foam: { value: new T.Color(0x597892) },
      tint: { value: 0.8 },
    },
  })
  sea.position.set(-92, -4.7, 0)
  scene.add(sea)
  for (let z = -14; z <= 15; z += 3.65) {
    scene.add(
      box([0.24, 6.05, 0.15], [-1.18, 3.91, z], 0x48515d),
      box([0.06, 1.15, 0.055], [-0.7, 0.58, z], 0x8c7664),
    )
    const wash = new T.PointLight(0xf7bd87, 5.1, 8, 1.56)
    wash.position.set(1.0, 2.45, z)
    scene.add(wash)
  }
  scene.add(box([0.068, 0.062, 31], [-0.7, 1.12, 0], 0x8c7664))
  const walker = cast(scene, 'kurapika', { at: [0.6, 0, 2], yaw: Math.PI, room: OBSERVATION_DECK })
  return framed(
    scene,
    {
      marks: [
        [7.35, 2.3, 8.62],
        [7.03, 2.26, 8.19],
        [6.91, 2.24, 8.17],
      ],
      aims: [
        [-1.11, 2.53, -0.75],
        [-1.19, 2.45, -1.3],
        [-1.2, 2.43, -1.4],
      ],
      lens: 46,
    },
    (t) => {
      phase.value = t * 1.25 + 4
      stroll(walker, t, { a: [0.69, 0, 1.94], b: [0.69, 0, -11.2], leave: 6.8 })
    },
  )
}

function spectacles() {
  const frame = new T.Group()
  const finish = metal(0x887d70, 0.63)
  for (const x of [-0.055, 0.055]) {
    const rim = new T.Mesh(new T.TorusGeometry(0.048, 0.0038, 8, 32), finish)
    rim.scale.set(1.04, 0.79, 1)
    rim.position.x = x
    const lens = new T.Mesh(
      new T.CircleGeometry(0.045, 32),
      new T.MeshPhysicalMaterial({
        color: 0xa2bccb,
        opacity: 0.12,
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
      }),
    )
    lens.position.x = x
    lens.scale.y = 0.82
    const arm = box([0.006, 0.005, 0.12], [x + 0.048 * Math.sign(x), 0.012, -0.051], 0x897d6d)
    frame.add(rim, lens, arm)
  }
  frame.add(
    tube(
      [
        [-0.012, 0.011, 0],
        [0, 0.021, 0.004],
        [0.012, 0.011, 0],
      ],
      { radius: 0.004, material: finish },
    ),
  )
  return frame
}

export function infirmary() {
  const id = 'tier-3-central-hospital-clinic'
  const scene = new T.Scene()
  scene.background = new T.Color(0x1a292f)
  scene.fog = new T.FogExp2(0x2a3a43, 0.083)
  scene.add(
    surfaces(id, [-16.1, 0, -6.82]),
    new T.HemisphereLight(0xbdcdd6, 0x535063, 1.31),
    box([1.62, 0.1, 0.7], [-0.07, 0.78, 0.49], 0x554634),
    box([1.48, 0.68, 0.58], [-0.07, 0.36, 0.48], 0x434948),
  )
  lamp(scene, [0.54, 1.28, 0.62], { hue: 0xffc686, power: 6.2, scale: 0.79 })
  const leorio = cast(scene, 'leorio-paradinight', {
    at: [-0.31, 0.01, -0.12],
    yaw: 0.15,
    room: id,
    pose: 'seated',
  })
  leorio.rig.head.traverse((part) => {
    if (!(part instanceof T.Mesh)) return
    const lens =
      part.geometry instanceof T.TorusGeometry && part.geometry.parameters.radius === 0.042
    const bridge =
      part.geometry instanceof T.BoxGeometry &&
      part.geometry.parameters.width === 0.045 &&
      part.geometry.parameters.height === 0.008
    if (lens || bridge) part.visible = false
  })
  const glass = spectacles()
  const cloth = new T.Mesh(
    new T.PlaneGeometry(0.144, 0.15, 8, 8),
    new T.MeshStandardMaterial({ color: 0xd5d3c8, roughness: 1, side: T.DoubleSide }),
  )
  const vertices = cloth.geometry.getAttribute('position')
  for (let i = 0; i < vertices.count; i++) {
    vertices.setZ(
      i,
      0.009 * Math.sin(vertices.getX(i) * 55) + 0.007 * Math.cos(vertices.getY(i) * 38),
    )
  }
  cloth.geometry.computeVertexNormals()
  scene.add(glass, cloth)
  return framed(
    scene,
    {
      marks: [
        [0.86, 1.43, 1.53],
        [0.68, 1.35, 1.52],
        [0.57, 1.25, 1.5],
      ],
      aims: [
        [-0.18, 1.18, 0.23],
        [-0.14, 1.19, 0.29],
        [-0.1, 1.15, 0.35],
      ],
      lens: 36,
    },
    (t) => {
      const take = ease(t, 0.79, 2.03)
      const wipe = ease(t, 2.31, 2.74) * (1 - ease(t, 4.77, 5.08))
      const lay = ease(t, 4.76, 5.87)
      leorio.play(t, 'seated', (rig) => {
        rig.head.rotation.x += 0.11 + 0.22 * take
        rig.head.rotation.y -= 0.11 * lay
      })
      leorio.face(t, { eye: 0.66 - 0.21 * wipe, brow: 0.1, mouthPress: 0.1 })
      const face = leorio.rig.head.localToWorld(new T.Vector3(0, -0.008, 0.174))
      glass.position
        .copy(face)
        .lerp(new T.Vector3(-0.15, 1.105, 0.37), take)
        .lerp(new T.Vector3(-0.05, 0.852, 0.54), lay)
      glass.rotation.set(
        -0.11 * take - (Math.PI / 2) * lay,
        0.16 + 0.24 * take,
        -0.24 * take * (1 - lay),
      )
      const grip = glass.localToWorld(new T.Vector3(0.103, 0.01, 0.01))
      const swab = glass.localToWorld(
        new T.Vector3(-0.06 + 0.031 * Math.sin(t * 11) * wipe, 0.011, 0.04),
      )
      cloth.position.copy(swab).lerp(new T.Vector3(-0.37, 0.87, 0.57), 1 - wipe)
      cloth.rotation.set(-0.36 - 0.92 * (1 - wipe), 0.27, -0.16 + Math.sin(t * 11) * 0.13 * wipe)
      reach(leorio, 1, {
        point: grip,
        direction: new T.Vector3(-0.52, -0.13, 0.7),
        weight: ease(t, 0.16, 0.95) * (1 - ease(t, 5.86, 6.77)),
      })
      reach(leorio, 0, {
        point: cloth.position,
        direction: new T.Vector3(0.51, 0, 0.85),
        weight: wipe,
        pose: 'book',
      })
    },
  )
}

export function instrument() {
  const scene = new T.Scene()
  scene.background = new T.Color(0x231e21)
  scene.fog = new T.FogExp2(0x302728, 0.062)
  scene.add(
    new T.HemisphereLight(0xc9b7a9, 0x554252, 1.23),
    box([6, 3.4, 0.15], [0, 1.69, -1.8], 0x56352a),
    box([4.5, 0.1, 4], [0, -0.055, 0], 0x403030),
    box([1.64, 0.095, 0.68], [0, 0.8, 0.64], 0x574033),
    box([1.37, 0.74, 0.46], [0, 0.37, 0.64], 0x3c2d31),
  )
  for (let x = -2.7; x < 3; x += 0.67)
    scene.add(box([0.038, 3.15, 0.03], [x, 1.56, -1.71], 0x825c40))
  lamp(scene, [-0.72, 1.31, 0.65], { hue: 0xffc695, power: 5.4, scale: 0.77 })
  const melody = cast(scene, 'melody', { at: [0.04, 0.03, -0.19], yaw: 0.04, pose: 'seated' })
  const builtIn = melody.root.getObjectByName('signature-flute')
  if (builtIn) builtIn.visible = false
  const caseBody = new T.Group()
  caseBody.position.set(-0.02, 0.87, 0.55)
  const lid = new T.Group()
  lid.position.z = -0.127
  lid.add(
    box([0.82, 0.036, 0.246], [0, 0.023, 0.12], 0x27232a),
    box([0.75, 0.008, 0.205], [0, 0.0, 0.12], 0x624148),
    box([0.055, 0.038, 0.018], [-0.21, 0.01, 0.247], 0xa98963),
  )
  const flute = fluteProp()
  flute.position.set(0.03, 0.03, 0.013)
  caseBody.add(
    box([0.82, 0.046, 0.257], [0, 0, 0], 0x27232a),
    box([0.754, 0.008, 0.21], [0, 0.027, 0], 0x693d47),
    flute,
    lid,
  )
  scene.add(caseBody)
  return framed(
    scene,
    {
      marks: [
        [0.69, 1.53, 1.61],
        [0.49, 1.47, 1.46],
        [0.44, 1.41, 1.43],
      ],
      aims: [
        [0.08, 1.01, 0.37],
        [0.04, 0.98, 0.42],
        [-0.06, 0.95, 0.48],
      ],
      lens: 35,
    },
    (t) => {
      const lower = ease(t, 1.36, 4.93)
      const release = ease(t, 5.18, 6.7)
      const settling = 0.04 * Math.sin(t * 15) * (1 - lower)
      lid.rotation.x = -1.17 * (1 - lower) + settling
      melody.play(t, 'seated', (rig) => {
        rig.head.rotation.x += 0.3 * (1 - 0.52 * release)
        rig.head.rotation.y -= 0.18 * release
      })
      melody.face(t, { eye: 0.56 + 0.2 * release, brow: -0.05, mouthPress: 0.1 })
      reach(melody, 1, {
        point: lid.localToWorld(new T.Vector3(-0.21, 0.02, 0.247)),
        direction: new T.Vector3(0, -0.38, 0.83),
        weight: ease(t, 0.35, 1.24) * (1 - release),
        pose: 'point',
      })
      reach(melody, 0, {
        point: caseBody.localToWorld(new T.Vector3(0.3, 0.05, 0.105)),
        direction: new T.Vector3(-0.03, -0.46, 0.85),
        weight: 0.82 * (1 - release),
      })
    },
  )
}
