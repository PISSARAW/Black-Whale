import * as T from 'three'
import { buildHumanFigure, type HumanLook } from '@black-whale/scene-kit/tour/humanFigure'
import { humanProfile } from '@black-whale/scene-kit/tour/humanProfiles'
import { humanAnimationRig } from '@black-whale/scene-kit/tour/humanAnimation'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import { kurapikaLock } from '@black-whale/scene-kit/tour/kurapikaGeometry'
import { box, flat, receiveLight } from '../stage'
import { cast, ease, framed, metal, oval, tube } from './sets'
import { contactPatch } from './contact'
import type { Point } from '../../../src/lib/scenery/princes/shots'

const green = 0x376435
const trim = 0xd35438
const ink = 0x172a25
const indigo = 0x334365
const ice = 0xe7eaf0

function lock(head: T.Object3D, shape: { path: Point[]; width: number }, ink: T.Material) {
  head.add(
    new T.Mesh(
      kurapikaLock(T, {
        points: shape.path,
        width: shape.width,
        depth: shape.width * 0.66,
        segments: 12,
        sides: 8,
      }),
      ink,
    ),
  )
}

function gonHair(head: T.Object3D) {
  const tones = [metal(0x161f1a, 0.035), metal(0x24352a, 0.03)]
  head.add(oval([0, 0.045, -0.017], [0.17, 0.191, 0.168], tones[0]))
  for (let i = 0; i < 9; i++) {
    const a = (2 * Math.PI * i) / 9
    const x = Math.sin(a),
      z = Math.cos(a)
    const tall = 0.285 + 0.133 * (1 - Math.abs(x)) + 0.04 * Math.sin(i * 3.1)
    lock(
      head,
      {
        width: 0.059 + (i % 2) * 0.01,
        path: [
          [x * 0.132, 0.085, z * 0.11],
          [x * 0.169, 0.181, z * 0.114],
          [x * 0.122, tall * 0.92, z * 0.084 - 0.021],
          [x * 0.071 - 0.03, tall + 0.033, z * 0.056 - 0.054],
        ],
      },
      tones[i % 2],
    )
  }
}

function killuaHair(head: T.Object3D) {
  const tones = [metal(0xe4e8f2, 0.01), metal(0xb2c0d8, 0.015), metal(0xcfdbef, 0.01)]
  head.add(oval([0, 0.056, -0.014], [0.176, 0.158, 0.168], tones[0]))
  for (let i = 0; i < 16; i++) {
    const a = (2 * Math.PI * i) / 16
    const x = Math.sin(a),
      z = Math.cos(a)
    const endY = z > 0.54 ? 0.025 + 0.039 * Math.sin(i * 5) : 0.002 + 0.16 * Math.sin(i * 2.39)
    lock(
      head,
      {
        width: 0.04 + (i % 3) * 0.006,
        path: [
          [x * 0.073, 0.181, z * 0.06],
          [x * 0.134, 0.179 - 0.037 * (i % 3), z * 0.116],
          [x * 0.174, 0.1 + endY * 0.42, z * 0.162],
          [x * 0.203 - 0.01, endY - 0.016, z * 0.154],
        ],
      },
      tones[i % 3],
    )
  }
}

function lowerLegs(
  rig: NonNullable<ReturnType<typeof humanAnimationRig>>,
  outfit: { gon: boolean; skin: number },
) {
  const leg = metal(outfit.skin, 0.025)
  const boot = metal(outfit.gon ? 0x2d5534 : 0x768ab7, 0.021)
  const upper = metal(outfit.gon ? trim : 0xc9d2e8, 0.013)
  rig.knees.forEach((knee) => {
    knee.children[0].visible = false
    const calves = new T.Mesh(new T.CylinderGeometry(0.065, 0.046, 0.404, 17), leg)
    calves.position.y = -0.192
    const ankle = new T.Mesh(
      new T.CylinderGeometry(0.063, 0.056, outfit.gon ? 0.206 : 0.097, 17),
      boot,
    )
    ankle.position.y = outfit.gon ? -0.356 : -0.404
    const cuff = new T.Mesh(new T.CylinderGeometry(0.065, 0.065, 0.028, 17), upper)
    cuff.position.y = outfit.gon ? -0.249 : -0.354
    knee.add(calves, ankle, cuff)
  })
}

function youngHunter(scene: T.Scene, options: { gon: boolean; x: number }) {
  const gon = options.gon
  const id = gon ? 'gon-freecss' : 'killua-zoldyck'
  const seen: HumanLook = {
    id,
    kind: 'avatar',
    spaceId: 'opening-memory',
    tierId: 'opening',
    at: [options.x, -0.42],
    y: 0,
    size: 0.42,
    colour: 0xbba18d,
    stage: 0,
    hidden: false,
    human: { identity: id, role: 'witness', pose: 'idle', aura: 'none' },
  }
  const profile = {
    ...humanProfile(seen),
    likeness: null,
    frame: 'child' as const,
    build: 'slim' as const,
    height: gon ? 0.91 : 0.94,
    hairStyle: 'shaved' as const,
    hair: gon ? ink : ice,
    face: gon ? ('round' as const) : ('narrow' as const),
    skin: gon ? 0xe0b28f : 0xe9c8b7,
    expression: 'neutral' as const,
    jacket: gon ? green : ice,
    shirt: gon ? 0x3c7438 : indigo,
    trousers: gon ? 0x385c35 : indigo,
    accent: gon ? trim : 0xbac7e3,
    clothing: 'civilian' as const,
    signatures: [],
  }
  const model = buildHumanFigure({ THREE: T, seen, profile, glow: flat })
  scene.add(model.root)
  model.root.position.set(options.x, 0, gon ? -0.42 : -0.67)
  model.root.rotation.y = gon ? Math.PI : -0.07
  const rig = humanAnimationRig(model.turns)!
  if (gon) gonHair(rig.head)
  else {
    killuaHair(rig.head)
    rig.head.getObjectByName('face-jaw-shadow')?.removeFromParent()
  }
  lowerLegs(rig, { gon, skin: profile.skin })
  if (gon) {
    rig.figure.add(
      tube(
        [
          [0, 0.935, 0.152],
          [0, 1.14, 0.176],
          [0, 1.34, 0.153],
          [0.013, 1.385, 0.122],
        ],
        { radius: 0.009, material: flat(trim) },
      ),
    )
  } else {
    const collar = new T.Mesh(new T.CylinderGeometry(0.076, 0.09, 0.067, 20), metal(indigo, 0.015))
    collar.position.set(0, 1.433, 0.004)
    rig.figure.add(collar)
    const shorts = rig.pelvis.children[1]
    if (shorts instanceof T.Mesh) shorts.material = metal(indigo, 0.018)
  }
  if (gon) {
    const pack = oval([0, 0.16, -0.145], [0.115, 0.153, 0.072], metal(0x543a31, 0.025))
    rig.torso.add(pack)
  }
  receiveLight(model.root)
  model.animate(0, 'idle')
  const feetAtRest = model.joints.feet.map((foot) => foot.getWorldPosition(new T.Vector3()))
  const shoesAtRest = model.joints.feet.map((foot) => foot.getWorldQuaternion(new T.Quaternion()))
  const steps = [
    { foot: 0, from: 0.4, until: 0.94, distance: 0.31 },
    { foot: 1, from: 1.01, until: 1.52, distance: 0.58 },
    { foot: 0, from: 1.57, until: 2.12, distance: 0.43 },
    { foot: 1, from: 2.14, until: 2.55, distance: 0.2 },
  ]
  return (time: number) => {
    const glance = ease(time, 0.3, 1.78)
    const plants = feetAtRest.map((foot) => foot.clone())
    let lift = 0
    for (const step of steps) {
      const progress = ease(time, step.from, step.until)
      const swing = 0.115 * Math.sin(Math.PI * progress)
      plants[step.foot].z += step.distance * progress
      plants[step.foot].y += swing
      lift = Math.max(swing, lift)
    }
    model.root.rotation.y = gon ? Math.PI : -0.07
    model.root.position.y = gon ? 0 : -0.045 + 0.15 * lift
    model.root.position.z = gon ? -0.42 : (plants[0].z + plants[1].z) / 2
    model.animate(time, 'idle', {
      motion(figure) {
        figure.torso.rotation.y += (gon ? -0.24 : 0.23) * glance
        figure.head.rotation.y += (gon ? -0.81 : 0.84) * glance
        figure.head.rotation.x -= 0.05 * glance
        if (gon) {
          figure.arms[0].rotation.z = 0.48
          figure.torso.rotation.x += 0.019 * Math.sin(time * 2.0)
          figure.torso.position.y += 0.008 * Math.sin(time * 2.7)
          figure.arms[1].rotation.z = -0.48
          model.joints.elbows.forEach((elbow) => (elbow.rotation.x = -0.85))
        } else {
          const swing = 0.65 * (plants[0].z - plants[1].z)
          figure.arms[0].rotation.x += swing
          figure.arms[1].rotation.x -= swing
        }
      },
    })
    if (!gon) {
      model.joints.feet.forEach((foot, i) => {
        const target = plants[i]
        const pole = target.clone().add(new T.Vector3(0, 0.37, 0.42))
        reachHumanLimb({ root: rig.legs[i], hinge: rig.knees[i], end: foot }, target, { pole })
        foot.quaternion.copy(
          foot.parent!.getWorldQuaternion(new T.Quaternion()).invert().multiply(shoesAtRest[i]),
        )
      })
    }
  }
}

function oldStreet(scene: T.Scene) {
  for (const [column, x] of [0.51, 2.71].entries()) {
    for (let i = 0; i < 7; i++) {
      const z = -2.03 - i * 0.94
      const height = 2.34 + (i % 3) * 0.42
      const stone = [0x62545b, 0x7d6863, 0x8e7970][(i + column) % 3]
      scene.add(box([0.63, height, 0.92], [x, height / 2, z], stone))
      const roof = new T.Mesh(new T.ConeGeometry(0.65, 0.44, 4), metal(0x473b4b, 0.025))
      roof.rotation.y = Math.PI / 4
      roof.position.set(x, height + 0.2, z)
      scene.add(roof)
      for (let floor = 0; floor < 3; floor++) {
        const y = 0.64 + floor * 0.61
        scene.add(box([0.68, 0.035, 0.94], [x, y - 0.21, z], 0x9b8272))
        scene.add(box([0.027, 0.24, 0.17], [x + (column ? -0.327 : 0.327), y, z], 0x393346))
      }
    }
  }
  scene.add(
    box([1.13, 3.65, 1.24], [3.12, 1.82, -0.75], 0x746062),
    box([1.18, 0.073, 1.29], [3.12, 1.02, -0.75], 0x8e7474),
    box([0.85, 0.47, 0.02], [3.08, 1.87, -0.115], 0x534353),
  )
  const tower = new T.Mesh(new T.ConeGeometry(0.37, 1.16, 5), metal(0x4e485b, 0.01))
  tower.position.set(1.33, 3.08, -8.93)
  scene.add(tower, box([0.57, 2.53, 0.61], [1.33, 1.26, -8.93], 0x857670))
  for (let i = 0; i < 40; i++) {
    scene.add(
      box(
        [0.24, 0.008, 0.15],
        [0.45 + (i % 7) * 0.31, -0.005, -1.02 - 0.34 * Math.floor(i / 7)],
        i % 2 ? 0x827478 : 0x756972,
      ),
    )
  }
}

function ridge(scene: T.Scene) {
  const rock = metal(0x777264, 0.025)
  for (let i = 0; i < 32; i++) {
    const u = i / 31
    const x = -1.24 + 0.36 * Math.sin(i * 2.4) - 0.12 * u
    const z = 1.65 - (i % 13) * 0.35
    const ledge = new T.Mesh(new T.DodecahedronGeometry(1, 0), rock)
    ledge.position.set(x, -0.33 - 0.16 * u, z)
    ledge.scale.set(0.58 - 0.22 * u, 0.41 + 0.1 * (i % 3), 0.34 + 0.2 * (i % 3))
    ledge.rotation.set(0.16 * i, 0.25 * i, 0.2 * Math.sin(i))
    scene.add(ledge)
  }
  for (let i = 0; i < 12; i++) {
    const distant = new T.Mesh(new T.DodecahedronGeometry(1, 0), metal(0x4c6059, 0.006))
    distant.position.set(-5.3 - i * 1.19, -0.15, -3.2 - Math.sin(i * 0.68) * 1.54 - i * 0.64)
    distant.scale.set(1.67, 0.39 + 0.13 * (i % 3), 1.15)
    scene.add(distant)
  }
}

function passerby(
  scene: T.Scene,
  at: Point,
  look: { coat: number; height: number; companion?: boolean; pack?: boolean },
) {
  const person = new T.Group()
  person.position.set(...at)
  person.scale.setScalar(look.height)
  const coat = metal(look.coat, 0.014)
  const skin = metal(0xd0a895, 0.011)
  const hair = metal(0x231e2b, 0.012)
  person.add(
    oval([0, 1.32, 0], [0.14, 0.168, 0.142], skin),
    oval([0, 1.38, -0.034], [0.16, 0.142, 0.157], hair),
    oval([0, 0.96, 0.008], [0.193, 0.283, 0.12], coat),
  )
  if (look.companion) {
    person.add(oval([0, 1.18, -0.078], [0.176, 0.255, 0.12], hair))
    const skirt = new T.Mesh(new T.CylinderGeometry(0.122, 0.212, 0.38, 12), metal(0x67455c, 0.015))
    skirt.position.y = 0.64
    person.add(skirt)
  }
  if (look.pack) {
    person.add(box([0.28, 0.33, 0.135], [0, 0.99, -0.149], 0xa28465))
    person.rotation.y = Math.PI
  }
  for (const sign of [-1, 1]) {
    const arm = oval([sign * 0.181, 0.91, 0.019], [0.06, 0.213, 0.07], coat)
    arm.rotation.z = sign * 0.17
    person.add(
      arm,
      oval([sign * 0.078, 0.386, sign * 0.051], [0.063, 0.389, 0.07], metal(0x322d3b, 0.012)),
    )
  }
  scene.add(person)
  return person
}

function dawn(scene: T.Scene) {
  const backdrop = new T.Mesh(
    new T.PlaneGeometry(34, 20),
    new T.ShaderMaterial({
      vertexShader: `
        varying vec2 field;
        void main() {
          field=uv;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
        }`,
      fragmentShader: `
        varying vec2 field;
        void main() {
          float dusk= smoothstep(.40,.70,field.y);
          float town=step(.5,field.x);
          vec3 coast=mix(vec3(.69,.37,.31),vec3(.18,.16,.29),dusk);
          vec3 street=mix(vec3(.56,.39,.45),vec3(.14,.20,.35),dusk);
          float cloud=pow(max(0.,sin(field.x*63.+sin(field.y*44.)*.63)*sin(field.y*70.-field.x*19.)),3.0);
          gl_FragColor=vec4(mix(coast,street,town)+.052*cloud,1.);
          #include <colorspace_fragment>
        }`,
    }),
  )
  backdrop.position.set(0, 1.6, -14)
  scene.add(backdrop)
}

export function twoHorizons() {
  const scene = new T.Scene()
  scene.background = new T.Color(0x8b7b99)
  scene.fog = new T.FogExp2(0x85789a, 0.055)
  const key = new T.DirectionalLight(0xffc697, 2.0)
  key.position.set(-3.2, 2.8, -5)
  const fill = new T.DirectionalLight(0xb5c4ea, 0.89)
  fill.position.set(0.9, 2.6, 4)
  scene.add(key, fill, new T.HemisphereLight(0xbac7e7, 0x765560, 0.82))
  scene.add(
    oval([-2.47, 0.84, -8.56], [0.41, 0.41, 0.018], flat(0xffdcaf)),
    box([42, 0.053, 82], [-21, -0.086, -33], 0x6288a0),
    box([1.56, 0.27, 2.67], [-1.19, -0.142, -0.15], 0x777264),
    box([4.5, 0.15, 9.23], [2.25, -0.086, -2.59], 0x70667a),
    box([3.2, 0.013, 0.017], [1.51, 0.26, -8.56], 0x9ca9be),
    box([0.036, 6.45, 0.14], [0, 2.25, -0.24], 0x181725),
  )
  const reflections = Array.from({ length: 24 }, (_, i) => {
    const glint = box(
      [0.11 + (i % 6) * 0.1, 0.004, 0.014],
      [-2.65 + Math.sin(i * 3.1) * 0.54, -0.055, -2.62 - i * 0.15],
      0xffcc98,
    )
    scene.add(glint)
    return glint
  })
  dawn(scene)
  ridge(scene)
  oldStreet(scene)
  passerby(scene, [-1.48, 0, 0.37], { coat: 0xb19c85, height: 0.38, pack: true })
  const companion = cast(scene, 'street-companion', { at: [1.65, 0, -0.48], yaw: -0.31 })
  companion.root.scale.setScalar(0.71)
  const nearPedestrians = [
    cast(scene, 'street-passenger-2', { at: [1.99, 0, -1.32], yaw: 2.85 }),
    cast(scene, 'street-passenger-3', { at: [1.18, 0, -2.12], yaw: 0.21 }),
  ]
  const shadow = [companion, ...nearPedestrians].map(({ root }) => {
    const patch = contactPatch(scene, { width: 0.52, depth: 0.4, alpha: 0.57 })
    patch.position.set(root.position.x, 0.006, root.position.z)
    return patch
  })
  for (let i = 2; i < 20; i++) {
    const x = i % 2 ? 1.98 + 0.18 * Math.sin(i * 2.2) : 1.16 + 0.08 * Math.sin(i * 2.2)
    const person = passerby(scene, [x, 0, -1.43 - i * 0.31], {
      coat: [0x8f695c, 0x4c5869, 0x746575, 0x9b8b73][i % 4],
      height: 0.79 + (i % 5) * 0.13,
    })
    person.rotation.y = i % 3 === 0 ? Math.PI : -0.26
  }
  const gon = youngHunter(scene, { gon: true, x: -1.03 })
  const killua = youngHunter(scene, { gon: false, x: 1.04 })
  return framed(
    scene,
    {
      marks: [
        [0, 1.06, 3.26],
        [0, 1.11, 2.96],
        [0, 1.14, 2.65],
      ],
      aims: [
        [0, 0.87, -0.47],
        [0, 0.91, -0.44],
        [0, 0.99, -0.42],
      ],
      lens: 34,
    },
    (t) => {
      gon(t)
      killua(t)
      companion.play(t, 'idle', (rig) => {
        rig.head.rotation.y -= 0.3 * ease(t, 0.43, 1.24)
      })
      for (const [i, passer] of nearPedestrians.entries()) {
        const move = ease(t, 0.39 + 0.3 * i, 1.81 + 0.3 * i)
        passer.play(t * 0.85 + i * 0.19, 'walk')
        passer.root.position.z = (i === 0 ? -1.32 : -2.12) + (i === 0 ? -0.53 : 0.32) * move
        passer.root.position.x = i === 0 ? 1.99 - 0.08 * move : 1.18 + 0.08 * move
        shadow[i + 1].position.x = passer.root.position.x
        shadow[i + 1].position.z = passer.root.position.z
      }
      reflections.forEach(
        (glow, i) => (glow.scale.x = 0.64 + 0.36 * Math.sin(t * 5 - i * 1.6) ** 2),
      )
    },
  )
}
