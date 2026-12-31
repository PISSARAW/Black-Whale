import * as T from 'three'
import { pictureWidth as width, pictureHeight as height } from './pictureSize'
import { humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import { surfaces } from '../../fighting-tserriednich-hisoka/stage'
import { box, flat } from '../stage'
import {
  amber,
  cast,
  dream,
  ease,
  framed,
  hand,
  light,
  metal,
  mix,
  motes,
  room,
  tube,
} from './sets'

function omenBow() {
  const shape = tube(
    [
      [0, 0.4, 0],
      [0.15, 0.22, 0],
      [0.19, 0, 0],
      [0.15, -0.22, 0],
      [0, -0.4, 0],
    ],
    { radius: 0.016, material: flat(0xffcf88) },
  )
  const cord = [-1, 1].map(
    () => new T.Mesh(new T.CylinderGeometry(0.0045, 0.0045, 1, 8), flat(0xc29d77)),
  )
  const bow = new T.Group()
  bow.add(shape, ...cord)
  return {
    bow,
    string(x: number) {
      cord.forEach((segment, i) => {
        const far = new T.Vector3(0, i ? 0.4 : -0.4, 0)
        const pulled = new T.Vector3(x, 0, 0)
        const span = far.clone().sub(pulled)
        segment.position.copy(pulled).lerp(far, 0.5)
        segment.scale.y = span.length()
        segment.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), span.normalize())
      })
    },
  }
}

function goldenShaft() {
  const arrow = new T.Group()
  const shaft = new T.Mesh(new T.CylinderGeometry(0.014, 0.014, 0.68, 8), flat(amber))
  const tip = new T.Mesh(new T.ConeGeometry(0.053, 0.151, 8), flat(0xffd18c))
  shaft.rotation.z = -Math.PI / 2
  tip.rotation.z = -Math.PI / 2
  tip.position.x = 0.41
  arrow.add(shaft, tip)
  return arrow
}

export function halkenburgArrow() {
  const { scene, key } = dream(0xe4b177, 0x18131a)
  key.intensity = 1.3
  room(scene, { floor: 0x44332f, wall: 0x3d2c37 })
  const prince = cast(scene, 'prince-halkenburg', { at: [-1.42, 0, 0.24], yaw: 1.04 })
  const balsamico = cast(scene, 'balsamilco-might', { at: [1.65, 0, -0.1], yaw: -0.82 })
  const followers = Array.from({ length: 6 }, (_, i) =>
    cast(scene, ['royal-army-soldier', 'babimyna', 'furykov'][i % 3], {
      at: [-2.95 + i * 0.57, 0, -0.9 - (i % 2) * 0.66],
      yaw: 0.91,
      guard: true,
    }),
  )
  const arrow = goldenShaft()
  const { bow, string } = omenBow()
  const flame = light(scene, [-0.84, 1.36, 0.62], 0xf1ba87)
  light(scene, [-1.47, 2.19, -0.14], 0xffd69a).intensity = 4.3
  light(scene, [1.32, 2.1, 1.25], 0xc09799).intensity = 4
  const hits = light(scene, [1.36, 1.16, 0.47], 0xffd0a4)
  const traces = followers.map((_, i) =>
    tube(
      [
        [-2.95 + i * 0.57, 0.011, -0.9 - (i % 2) * 0.66],
        [-1.28 + i * 0.17, 0.031, -0.47],
        [-1.09, 0.71, 0.22],
        [-0.99, 1.14, 0.32],
      ],
      { radius: 0.014, material: flat(i % 2 ? 0xa47661 : 0xde9d66) },
    ),
  )
  scene.add(arrow, bow, ...traces)
  const dust = motes(scene)
  return framed(
    scene,
    {
      marks: [
        [-1.38, 1.55, 3.55],
        [-1.25, 1.48, 2.81],
        [-0.7, 1.49, 2.32],
        [0.64, 1.49, 2.03],
        [1.14, 1.45, 1.59],
      ],
      aims: [
        [-0.67, 1.26, -0.39],
        [-0.94, 1.31, -0.23],
        [-0.87, 1.34, 0.12],
        [1.13, 1.47, -0.02],
        [1.65, 1.42, -0.07],
      ],
      lens: 34,
      follow(mark, progress) {
        const pan = ease(progress, 0.25, 0.49)
        mark.aim.lerp(arrow.position, 0.68 * pan)
        return mark
      },
    },
    (t) => {
      const draw = ease(t, 0.48, 2.96)
      const release = ease(t, 3.62, 4.08)
      const impact = ease(t, 3.87, 4.08) * (1 - ease(t, 4.11, 4.46))
      const brace = ease(t, 0.08, 0.68)
      const load = ease(t, 0.68, 3.04)
      const kick = ease(t, 3.4, 3.58) * (1 - ease(t, 3.63, 4.12))
      prince.root.position.set(-1.42 - 0.117 * load + 0.24 * release - 0.053 * kick, 0, 0.24)
      prince.root.rotation.y = 1.04 - 0.2 * load + 0.18 * release
      prince.play(t, 'idle', (rig) => {
        rig.figure.position.y -= 0.091 * brace - 0.034 * release
        rig.figure.rotation.z += 0.075 * load - 0.16 * kick
        rig.torso.rotation.y += 0.39 * load - 0.33 * release
        rig.torso.rotation.z += 0.098 * kick
        rig.head.rotation.y -= 0.21 * load - 0.15 * release
        rig.head.rotation.x -= 0.1 * kick
        rig.legs[0].rotation.set(-0.17 * brace, 0, 0.17 * brace)
        rig.legs[1].rotation.set(0.12 * brace, 0, -0.21 * brace)
        rig.knees[0].rotation.x += 0.24 * brace - 0.11 * release
        rig.knees[1].rotation.x += 0.13 * brace + 0.05 * kick
      })
      const destination = prince.rig.head.parent!.worldToLocal(new T.Vector3(1.65, 1.49, -0.1))
      destination.sub(prince.rig.head.position)
      const sight = T.MathUtils.clamp(Math.atan2(destination.x, destination.z), -0.78, 0.78)
      prince.rig.head.rotation.y = mix(prince.rig.head.rotation.y, sight, 0.76 * brace)
      prince.face(t, {
        eye: 0.79 - 0.35 * load + 0.09 * release,
        brow: 0.22 * load,
        mouthPress: 0.38 + 0.39 * load,
      })
      bow.position.set(
        -0.89 - 0.06 * load + 0.12 * release,
        1.23 + 0.14 * draw - 0.058 * kick,
        0.37,
      )
      bow.rotation.set(0.11, 0, -0.13 + 0.11 * draw - 0.18 * kick)
      const nock = -0.12 - 0.27 * draw * (1 - ease(t, 3.6, 3.76))
      string(nock)
      const handle = bow.localToWorld(new T.Vector3(0.17, 0, 0)).toArray()
      const drawHand = bow
        .localToWorld(new T.Vector3(nock - 0.23 * kick, 0.07 * kick, -0.1 * kick))
        .toArray()
      hand(prince, 1, { to: handle, pose: 'fist' })
      hand(prince, 0, { to: drawHand, pose: 'book', weight: 1 - 0.51 * release })
      followers.forEach((f, i) => {
        f.play(t * 0.7 + i * 0.1)
        hand(f, 1, {
          to: [-2.81 + i * 0.57, 1.17 + 0.09 * draw, -0.61 - (i % 2) * 0.66],
          weight: 0.68 * draw,
        })
        const extent = ease(t, 0.22 + i * 0.09, 1.42 + i * 0.14)
        traces[i].geometry.setDrawRange(
          0,
          3 * Math.floor((traces[i].geometry.index!.count * extent) / 3),
        )
        traces[i].visible = t < 3.19
      })
      const shaft = bow.localToWorld(new T.Vector3(nock + 0.31, 0.017, 0))
      arrow.position.set(
        mix(shaft.x, 1.27, release),
        mix(shaft.y, 1.31, release) + 0.05 * Math.sin(release * Math.PI),
        mix(shaft.z, -0.02, release),
      )
      arrow.rotation.z = -0.025 * release
      arrow.visible = t > 0.64 && t < 101 / 24
      balsamico.play(t * 0.54)
      balsamico.rig.figure.rotation.z = -0.22 * impact
      const knees = ease(t, 4.12, 4.46)
      balsamico.rig.figure.position.y -= 0.055 * knees
      balsamico.rig.legs.forEach((leg) => (leg.rotation.x -= 0.11 * knees))
      balsamico.rig.knees.forEach((knee) => (knee.rotation.x += 0.25 * knees))
      balsamico.rig.head.rotation.y += 0.36 * impact
      balsamico.face(t, { eye: 0.91 - 0.79 * impact, brow: 0.17 * impact, mouthPress: 0.16 })
      hits.intensity = 1 + 11 * impact
      flame.intensity = 2.2 + 5.4 * draw * (1 - release)
      dust(t * 0.75)
    },
  )
}

export function fluteProp() {
  const flute = new T.Group()
  const shaft = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.59, 16), metal(0xdbc0a0, 0.67))
  shaft.rotation.z = Math.PI / 2
  flute.add(shaft)
  for (let i = 0; i < 6; i++)
    flute.add(box([0.019, 0.005, 0.014], [-0.15 + i * 0.053, 0.012, 0.003], 0xab8865))
  return flute
}

function resonantGlasses(scene: T.Scene) {
  const centre = new T.Vector3(1.03, 0.79, -0.78)
  scene.add(box([2.35, 0.09, 0.88], [centre.x, centre.y - 0.05, centre.z], 0x57404a))
  for (const x of [centre.x - 0.94, centre.x + 0.94]) {
    scene.add(box([0.11, 0.78, 0.62], [x, 0.39, centre.z], 0x302938))
  }
  const bowl = new T.LatheGeometry(
    [
      [0.008, 0],
      [0.047, 0.026],
      [0.062, 0.07],
      [0.061, 0.105],
      [0.059, 0.105],
      [0.058, 0.069],
      [0.045, 0.029],
      [0.008, 0.006],
    ].map(([r, y]) => new T.Vector2(r, y)),
    18,
  )
  const glass = new T.MeshPhongMaterial({
    color: 0xbeb3a4,
    transparent: true,
    opacity: 0.55,
    shininess: 90,
    depthWrite: false,
  })
  const wine = metal(0x7d1f39, 0.24)
  const lipMaterial = metal(0xdedacc, 0.46)
  const heraldic = new T.MeshStandardMaterial({
    color: 0xcc9855,
    roughness: 0.33,
    metalness: 0.42,
    emissive: 0x9a4f18,
  })
  const rippleShape = new T.TorusGeometry(0.048, 0.002, 6, 28)
  const caps = new T.TorusGeometry(0.058, 0.0025, 6, 28)
  // Match the three confirmed deaths at the close of chapter 383.
  const falls = new Map([
    [4, { prince: 'momoze', impact: 2.055 }],
    [8, { prince: 'salesale', impact: 2.269 }],
    [12, { prince: 'kacho', impact: 3.48 }],
  ])
  const glasses = Array.from({ length: 14 }, (_, i) => {
    const x = centre.x + (Math.floor(i / 2) - 3) * 0.31
    const z = centre.z + (i % 2 ? -0.19 : 0.19)
    const fall = falls.get(i)
    const halkenburg = i === 6
    const stemware = new T.Group()
    if (fall) stemware.name = `${fall.prince}-banquet-glass`
    if (halkenburg) stemware.name = 'halkenburg-banquet-glass'
    const cup = new T.Mesh(bowl, glass)
    cup.position.y = 0.116
    const lip = new T.Mesh(caps, halkenburg ? heraldic : lipMaterial)
    lip.rotation.x = -Math.PI / 2
    lip.position.y = 0.221
    const liquid = new T.Mesh(new T.CylinderGeometry(0.051, 0.038, 0.025, 20), wine)
    liquid.position.y = 0.171
    stemware.add(cup, lip, liquid, box([0.011, 0.11, 0.011], [0, 0.055, 0], 0x9c8171))
    const foot = new T.Mesh(new T.CylinderGeometry(0.037, 0.043, 0.008, 20), glass)
    foot.position.y = 0.007
    stemware.add(foot)
    const ring = new T.Mesh(
      rippleShape,
      new T.MeshBasicMaterial({ color: 0xf3cb8b, transparent: true, depthWrite: false }),
    )
    ring.position.y = 0.185
    ring.rotation.x = -Math.PI / 2
    stemware.add(ring)
    scene.add(stemware)
    const spill = fall
      ? new T.Mesh(new T.CircleGeometry(1, 24), new T.MeshBasicMaterial({ color: 0x74283c }))
      : undefined
    if (spill) {
      spill.rotation.x = -Math.PI / 2
      spill.position.set(x + 0.086, centre.y + 0.003, z + 0.12)
      scene.add(spill)
    }
    return { stemware, ring, liquid, x, z, fall, spill, halkenburg }
  })
  return (time: number) => {
    for (const [
      i,
      { stemware, ring, liquid, x, z, fall, spill, halkenburg },
    ] of glasses.entries()) {
      const travel = time - (1.13 + i * 0.148)
      const reach = ease(travel, 0, 0.65)
      ring.material.opacity = 0.23 + 0.77 * ease(travel, 0, 0.12) * (1 - ease(travel, 0.21, 0.65))
      ring.scale.setScalar(0.47 + 0.73 * reach)
      if (!fall || !spill) {
        stemware.position.set(x, centre.y, z)
        if (halkenburg) {
          const feint = ease(time, 2.95, 3.164) * (1 - ease(time, 3.17, 3.51))
          heraldic.emissiveIntensity =
            0.13 + 1.13 * ease(time, 2.56, 2.98) * (1 - ease(time, 3.28, 3.72))
          stemware.rotation.x = 1.18 * feint
          stemware.rotation.z = 0.27 * feint
          stemware.position.y += 0.043 * feint
        }
        continue
      }
      const pivot = ease(time, fall.impact - 0.26, fall.impact)
      const rebound =
        ease(time, fall.impact, fall.impact + 0.045) *
        (1 - ease(time, fall.impact + 0.045, fall.impact + 0.14))
      const drained = ease(time, fall.impact - 0.05, fall.impact + 0.21)
      stemware.rotation.x = 1.48 * pivot - 0.14 * rebound
      stemware.rotation.z = -0.27 * pivot
      stemware.position.set(
        x + 0.026 * pivot,
        centre.y + 0.048 * pivot + 0.021 * rebound,
        z + 0.025 * pivot,
      )
      liquid.scale.y = Math.max(0.001, 1 - drained)
      liquid.visible = drained < 0.99
      ring.material.opacity *= 1 - drained
      spill.visible = drained > 0.01
      spill.scale.set(0.117 * drained, 0.091 * drained, 1)
    }
  }
}

export function melodyWave() {
  const { scene, key } = dream(0xe5b78f, 0x1e1821)
  key.intensity = 1.14
  scene.add(surfaces('tier-1-banquet-hall', [0, 0, -13.1]))
  const melody = cast(scene, 'melody', { at: [-0.29, 0, 0.05], yaw: 0.59 })
  const stageFlute = melody.root.getObjectByName('signature-flute')
  if (stageFlute) stageFlute.visible = false
  const flute = fluteProp()
  scene.add(flute)
  const local = light(scene, [-0.7, 1.72, 0.87], 0xffba84)
  local.intensity = 4.65
  const dust = motes(scene)
  const glasses = resonantGlasses(scene)
  const material = new T.MeshBasicMaterial({
    color: 0xf0b572,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  })
  const wave = new T.Mesh(new T.TorusGeometry(1, 0.013, 8, 90), material)
  wave.rotation.x = -Math.PI / 2 + 0.24
  wave.position.set(-0.29, 1.13, 0.14)
  scene.add(wave)
  return framed(
    scene,
    {
      marks: [
        [-0.51, 1.28, 0.87],
        [-0.66, 1.36, 1.83],
        [0.66, 1.63, 1.31],
        [1.03, 1.98, 0.72],
      ],
      aims: [
        [-0.078, 1.17, 0.2],
        [-0.07, 1.22, 0.13],
        [1.05, 0.99, -0.61],
        [1.14, 0.83, -0.61],
      ],
      lens: 33,
      follow(mark, progress) {
        mark.aim.lerp(flute.position, 0.83 * (1 - ease(progress, 0.13, 0.67)))
        return mark
      },
    },
    (t) => {
      melody.play(t, 'flute')
      const head = melody.rig.head.getWorldPosition(new T.Vector3())
      const mouth = melody.rig.head.localToWorld(new T.Vector3(0, -0.083, 0.16))
      flute.rotation.set(0.04, -0.21, 0.025)
      flute.position.copy(mouth).add(new T.Vector3(0.162, -0.006, 0.015))
      flute.visible = t >= 8 / 24
      const near = flute.localToWorld(new T.Vector3(-0.033, -0.039, 0.044))
      const far = flute.localToWorld(new T.Vector3(0.15, -0.01, 0.019))
      hand(melody, 0, { to: far.toArray(), pose: 'book' })
      hand(melody, 1, { to: near.toArray(), pose: 'book' })
      const note = ease(t, 0.08, 0.79)
      const secondNote = ease(t, 0.7, 0.81) * (1 - ease(t, 1.06, 1.18))
      const handRig = humanHandRig(melody.joints.hands[0])
      if (handRig) handRig.fingers[2].proximal.rotation.x += 0.27 * secondNote
      const nearRig = humanHandRig(melody.joints.hands[1])
      const firstNote = ease(t, 0.29, 0.41) * (1 - ease(t, 0.51, 0.68))
      if (nearRig) nearRig.fingers[1].proximal.rotation.x += 0.23 * firstNote
      melody.rig.torso.rotation.x -= 0.022 * note
      melody.face(t, { eye: 0.78 - 0.43 * note, jaw: 0.074 })
      const spread = ease(t, 0.09, 3.72)
      wave.scale.set(0.11 + 3.26 * spread, 0.09 + 1.5 * spread, 1)
      wave.position.set(mix(-0.29, 1.15, spread), mix(head.y - 0.26, 0.13, spread), 0.14)
      material.opacity = 0.44 * note * (1 - ease(t, 1.1, 2.38))
      glasses(t)
      dust(t)
    },
  )
}

export function arrowFluteSeam(context: CanvasRenderingContext2D, frame: number) {
  if (frame < 929 || frame > 944) return
  const phase = ease(frame, 929, 944)
  const forming = ease(frame, 932, 940)
  const cover = 0.55 + 0.45 * Math.sin(Math.PI * phase)
  const x = width * 0.5,
    y = height * 0.51
  const reach = width * (0.1 + 0.1 * cover)
  context.save()
  const light = context.createRadialGradient(x, y, 0, x, y, width * 0.47)
  light.addColorStop(0, `rgba(63,40,41,${0.86 * cover})`)
  light.addColorStop(1, `rgba(12,9,16,${0.47 * cover})`)
  context.fillStyle = light
  context.fillRect(0, 0, width, height)
  context.strokeStyle = `rgba(255,215,155,${cover * (1 - 0.9 * ease(frame, 938, 944))})`
  context.shadowColor = '#d9a070'
  context.shadowBlur = 15 * cover
  context.lineWidth = 3.0 + 2.6 * forming
  context.beginPath()
  context.moveTo(x - reach, y + 10 * (1 - forming))
  context.lineTo(x + reach, y)
  context.stroke()
  context.beginPath()
  context.moveTo(x + reach - 29 * (1 - forming), y - 13 * (1 - forming))
  context.lineTo(x + reach, y)
  context.lineTo(x + reach - 29 * (1 - forming), y + 13 * (1 - forming))
  context.stroke()
  context.fillStyle = `rgba(49,31,34,${cover * forming})`
  for (let i = 0; i < 6; i++) {
    context.beginPath()
    context.arc(x - reach * 0.45 + i * reach * 0.17, y, 2.3, 0, 2 * Math.PI)
    context.fill()
  }
  context.restore()
}
