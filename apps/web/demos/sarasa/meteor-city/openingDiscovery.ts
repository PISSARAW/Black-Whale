import * as THREE from 'three'
import { settleOn } from '../../succession-opening/onirique/contact'
import { humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import { placeKuroroFoot } from './kuroroFootPlacement'
import { prepareClearing, rainAt } from './openingForestSearch'
import { accent, pacePaku } from './openingInvitationMotion'
import { express, reach, stillFeet } from './openingScreeningDay'
import { box } from './openingSet'
import { portrait } from './openingTroupeBeginningsCamera'

type Voice = readonly (number | undefined)[]
type Clearing = ReturnType<typeof prepareClearing>
const { smoothstep, lerp } = THREE.MathUtils
const release = 3.7
const caught = 4.42
const opening = 12.02
const notice = 13.62
const bagX = -0.74
const bagZ = -13.42
const marks = {
  paku: [-1.25, -10.16],
  sheera: [-1.84, -9.93],
  phinks: [0.55, -10.02],
  feitan: [1.31, -9.53],
  franklin: [-0.66, -8.97],
  nobunaga: [0.06, -9.34],
  sharl: [0.93, -8.97],
  machi: [-2.27, -9.38],
} as const

const approach: Parameters<typeof pacePaku>[2]['route'] = {
  keys: [
    [0, -0.77, -11.1, 0, -0.43],
    [1.62, -0.78, -12.11, 0, -0.63],
    [3.27, -0.76, -12.99, 0, 0],
  ],
  contacts: [0.05, 0.49, 0.91, 1.34, 1.77, 2.19, 2.62, 3.1, 3.36],
  rush: [90, 91, 92, 93],
  heading: [Math.PI, Math.PI],
}

function makeFold() {
  const bundle = new THREE.Group()
  const cloth = new THREE.MeshStandardMaterial({
    color: 0x242c2e,
    roughness: 0.86,
    side: THREE.DoubleSide,
  })
  const dark = new THREE.MeshStandardMaterial({
    color: 0x0d1113,
    roughness: 0.93,
    side: THREE.DoubleSide,
  })
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.31, 32, 18), cloth)
  body.scale.set(1, 0.53, 0.85)
  body.position.y = -0.14
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.21, 32), dark)
  hole.rotation.x = -Math.PI / 2
  hole.scale.y = 0.79
  const edge = new THREE.Mesh(new THREE.TorusGeometry(0.214, 0.021, 9, 36), cloth)
  edge.rotation.x = -Math.PI / 2
  edge.scale.y = 0.8
  const flaps = [-1, 1].map((side) => {
    const hinge = new THREE.Group()
    hinge.position.x = side * 0.17
    const fabric = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 10), cloth)
    fabric.position.set(-side * 0.085, 0.002, 0)
    fabric.scale.set(0.91, 0.095, 0.92)
    hinge.add(fabric)
    bundle.add(hinge)
    return hinge
  })
  bundle.add(body, hole, edge)
  bundle.scale.setScalar(0.85)
  return { bundle, flaps }
}

function prepareVignette() {
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthTest: false,
    depthWrite: false,
    uniforms: { strength: { value: 0.4 } },
    vertexShader: `
      varying vec2 uvScreen;
      void main() {
        uvScreen = uv * 2.0 - 1.0;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }`,
    fragmentShader: `
      varying vec2 uvScreen;
      uniform float strength;
      void main() {
        float radius = length((uvScreen + vec2(0.0, 0.08)) * vec2(0.91, 0.68));
        float shade = smoothstep(0.32, 1.10, radius);
        gl_FragColor = vec4(0.012, 0.022, 0.029, strength * shade);
      }`,
  })
  const veil = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material)
  veil.frustumCulled = false
  veil.renderOrder = 20
  return veil
}

function setupDiscovery() {
  const set = prepareClearing()
  set.scene.background = new THREE.Color(0x18272d)
  set.scene.fog = new THREE.FogExp2(0x1d2b30, 0.091)
  set.sky.color.setHex(0x91acb3)
  set.sky.groundColor.setHex(0x223135)
  set.sky.intensity = 0.68
  set.key.color.setHex(0x94b8c5)
  set.key.position.set(1.54, 6.5, -9.7)
  set.key.intensity = 0.58
  const rim = new THREE.DirectionalLight(0xa6c9d2, 0.95)
  rim.position.set(-4.0, 5.75, -16.3)
  const bounce = new THREE.PointLight(0x8097a4, 2.0, 4.6, 1.56)
  bounce.position.set(0.13, 1.78, -14.75)
  const groundWet = new THREE.Mesh(
    new THREE.CircleGeometry(1.0, 46),
    new THREE.MeshStandardMaterial({
      color: 0x2a3d42,
      roughness: 0.34,
      transparent: true,
      opacity: 0.73,
    }),
  )
  groundWet.rotation.x = -Math.PI / 2
  groundWet.position.set(-0.42, 0.014, -13.09)
  groundWet.scale.set(1.2, 1.07, 1)
  const fold = makeFold()
  const ropeEnd = box([0.024, 0.67, 0.021], [bagX, 3.65, bagZ], 0x554e3e)
  const sheath = set.bag.children.find((part) => part.position.y === 0.445)
  if (sheath) sheath.visible = false
  const paperLight = new THREE.PointLight(0xb2c1ca, 0.23, 0.79, 2)
  paperLight.position.copy(set.note.localToWorld(new THREE.Vector3(0.12, 0.09, 0.29)))
  paperLight.visible = false
  const veil = prepareVignette()
  set.scene.add(rim, bounce, fold.bundle, ropeEnd, groundWet, paperLight, veil)
  return { ...set, fold, ropeEnd, paperLight, veil }
}

type Discovery = ReturnType<typeof setupDiscovery>

function bagMotion({ bag, fold, ropeEnd }: Discovery, t: number) {
  const fall = THREE.MathUtils.clamp((t - release) / (caught - release), 0, 1)
  const weight = 0.62 * smoothstep(t, caught, 4.76) + 0.38 * smoothstep(t, 4.78, 5.6)
  const unlock = smoothstep(t, opening, 13.65)
  const cover = smoothstep(t, 46.7, 48.8)
  const x = bagX + 0.035 * (1 - fall) * Math.sin(t * 3.14)
  const y = lerp(3.12, 1.14, fall ** 2) - 0.89 * weight
  bag.position.set(x, y, bagZ + 0.29 * weight)
  bag.rotation.set(0.16 * fall + 0.85 * weight, -0.1 * fall, 0.055 * Math.sin(t * 4) * (1 - fall))
  bag.scale.set(0.84 + 0.15 * weight, 0.9 - 0.45 * weight, 0.86 + 0.11 * weight)
  bag.visible = t < opening
  ropeEnd.rotation.z =
    0.15 * Math.sin(t * 7) * accent(t, [release - 0.03, release + 0.07, 4.28, 4.8])
  ropeEnd.visible = t < 6.25
  const gape = unlock * (1 - 0.89 * cover)
  fold.bundle.visible = t >= opening
  fold.bundle.position.set(x, 0.239 + 0.012 * unlock, bag.position.z)
  fold.bundle.rotation.set(0.075, 0.15, -0.03)
  fold.flaps.forEach((hinge, index) => {
    hinge.rotation.z = (index ? 1 : -1) * (0.93 * gape)
  })
}

function playKuroro(stage: Discovery, t: number, voice: Voice) {
  const {
    grove: { kuroro },
    bag,
    fold,
    tears,
  } = stage
  const { cast } = kuroro
  const { model, rig } = cast
  const brace = smoothstep(t, 3.03, 3.68)
  const impact = smoothstep(t, caught - 0.02, 4.73)
  const sit = smoothstep(t, 4.74, 5.57)
  const step = smoothstep(t, 4.43, 4.99)
  const load = accent(t, [4.25, 4.62, 4.86, 5.55])
  const untie = accent(t, [7.05, 8.19, 11.46, 12.28])
  const flinch = accent(t, [13.35, 13.63, 13.81, 14.19])
  const see = smoothstep(t, notice - 0.08, notice + 0.27)
  const lock = accent(t, [13.53, 14.07, 16.65, 17.12])
  const grief = smoothstep(t, 16.52, 20.48)
  const recoil = smoothstep(t, 17.17, 18.19)
  const steady = smoothstep(t, 36.88, 38.56)
  const close = smoothstep(t, 46.66, 48.62)
  const breath =
    accent(t, [16.95, 17.19, 17.37, 17.78]) +
    0.53 * accent(t, [19.25, 19.55, 19.76, 20.28]) +
    0.36 * accent(t, [22.4, 22.62, 22.83, 23.23])

  pacePaku(cast, Math.min(t, 3.27), { route: approach, glance: 0, relaxedWalk: true })
  const footPins = model.joints.feet.map((foot) => foot.getWorldPosition(new THREE.Vector3()))
  model.root.position.y -= 0.06 * brace + 0.27 * impact + 0.26 * sit + 0.038 * grief
  model.root.position.x -= 0.074 * impact * (1 - 0.45 * sit)
  model.root.position.z += 0.11 * impact + 0.235 * sit + 0.066 * recoil
  rig.figure.rotation.x +=
    0.095 * brace + 0.31 * load + 0.31 * sit + 0.15 * untie - 0.23 * see + 0.09 * breath
  rig.figure.rotation.z -= 0.13 * load + 0.046 * sit - 0.12 * recoil
  rig.torso.rotation.x += 0.039 * breath - 0.12 * lock
  rig.head.rotation.x += -0.23 * brace + 0.32 * load + 0.24 * untie - 0.095 * flinch + 0.11 * grief
  rig.head.rotation.y += -0.13 * recoil + 0.27 * steady
  rig.head.rotation.z += 0.07 * load - 0.08 * recoil + 0.044 * breath

  if (t >= 3.27) {
    for (const [side, point] of footPins.entries()) {
      if (side === 1) {
        point.x -= 0.113 * step
        point.z += 0.282 * step
        point.y += 0.083 * Math.sin(Math.PI * step)
      }
      placeKuroroFoot(cast, { point, yaw: Math.PI - (side ? 0.18 * step : 0), pitch: 0 }, side)
    }
  }

  for (const side of [0, 1]) {
    const sign = side ? -1 : 1
    const target = bag.localToWorld(new THREE.Vector3(sign * 0.23, -0.255, 0.09))
    target.y = Math.min(1.09, target.y)
    target.x -= 0.046 * sign * untie
    if (t >= opening) {
      target
        .copy(fold.bundle.position)
        .add(new THREE.Vector3(sign * (0.154 + 0.039 * see), 0.056, 0.106))
    }
    const tremor = see * (0.26 + 0.74 * breath) * (1 - 0.94 * lock)
    target.y += 0.012 * Math.sin(t * 19 + side * 0.6) * tremor
    target.x += 0.006 * Math.sin(t * 23 + side) * tremor
    if (side === 1) {
      const mud = new THREE.Vector3(-1.11, 0.073, -12.56)
      target.lerp(mud, 0.97 * recoil * (1 - close))
    }
    reach(cast, { side, point: target, weight: brace * (0.99 - 0.045 * recoil) })
    humanHandRig(model.joints.hands[side])?.pose(
      'fist',
      0.81 * impact * (1 - 0.56 * see) * (side ? 1 - 0.94 * recoil : 1),
    )
  }

  tears.forEach((trace) => {
    trace.visible = grief > 0.04
    trace.material.opacity = grief * 0.85
  })
  const catchBreath = accent(t, [13.48, 13.66, 13.81, 14.09])
  const refocus = accent(t, [18.02, 18.19, 18.39, 18.95])
  express(kuroro, lerp(t, 14.41, lock), {
    jaw: Math.max(voice[2] ?? 0, 0.26 * catchBreath + 0.19 * breath + 0.06 * grief),
    brow: -0.45 - 0.45 * see + 0.24 * steady,
    lift: 0.018 * see,
    eye: 0.97 + 0.57 * see - 0.35 * grief - 0.22 * refocus,
    gazeY: -0.58 * untie - 0.54 * see + 0.33 * steady,
    mouthPress: 0.25 * (1 - see) + 0.46 * lock,
    frown: 0.19 + 0.52 * see,
    mouthSkew: -0.1 * grief + 0.12 * breath,
    tremble: 0.52 * grief,
    tears: 0.99 * grief,
    pallor: 0.6 * see,
  })
}

function playUvo(stage: Discovery, t: number, voice: Voice) {
  const {
    grove: { uvo },
    ropeEnd,
  } = stage
  const { cast } = uvo
  const { model, rig } = cast
  const high = t < 6.82
  const look = smoothstep(t, 13.4, 16.65)
  const settle = smoothstep(t, 20.9, 23.11)
  const faceKuroro = smoothstep(t, 31.7, 33.65)
  const highYaw = 1.36
  const groundYaw = lerp(-1.06, -0.46, faceKuroro)
  model.root.position.set(high ? -1.67 : 0.97, high ? 3.29 : 0, high ? -13.6 : -13.43)
  model.root.rotation.y = high ? highYaw : groundYaw
  model.animate(t + 720, 'idle', {
    motion() {
      rig.figure.rotation.x += high ? 0.59 : 0.14 + 0.19 * settle
      rig.head.rotation.x += high ? 0.32 : 0.29 * look - 0.15 * faceKuroro
      rig.head.rotation.y += high ? 0.23 : -0.42 * look + 0.23 * faceKuroro
      rig.legs.forEach((leg, side) => {
        leg.rotation.x += high ? -0.88 : -0.24 * settle
        rig.knees[side].rotation.x += high ? 1.15 : 0.31 * settle
      })
    },
  })
  if (!high) {
    settleOn(model.root, model.joints.feet)
    stillFeet(cast, groundYaw)
  }
  if (high) {
    reach(cast, {
      side: 1,
      point: ropeEnd.position.clone().add(new THREE.Vector3(-0.07, 0.23, 0.008)),
      weight: 0.93,
    })
  } else {
    const at = rig.head.localToWorld(new THREE.Vector3(-0.17, -0.22, 0.15))
    reach(cast, { side: 0, point: at, weight: accent(t, [16.97, 18.21, 20.95, 23.37]) * 0.84 })
  }
  express(uvo, t, {
    jaw: voice[3] ?? 0,
    brow: -0.42 - 0.3 * look,
    eye: 0.92 + 0.42 * look,
    frown: 0.27 + 0.44 * look,
    gazeY: -0.36 * look,
    pallor: 0.24 * look,
  })
}

function playWitnesses(grove: Clearing['grove'], t: number, voice: Voice) {
  grove.salassa.cast.model.root.visible = false
  for (const [index, id] of (Object.keys(marks) as Array<keyof typeof marks>).entries()) {
    const actor = grove[id]
    const { cast } = actor
    const { model, rig } = cast
    const [x, z] = marks[id]
    const recoil = accent(t, [20.6 + 0.23 * index, 21.23 + 0.2 * index, 23.5 + 0.13 * index, 34.04])
    const dread = smoothstep(t, 14.09 + 0.24 * index, 27.1 + 0.16 * index)
    const yaw = Math.atan2(bagX - x, bagZ - z)
    model.root.position.set(x, 0, z)
    model.root.rotation.y = yaw
    model.animate(t + 720 + index * 0.11, 'idle', {
      motion() {
        rig.figure.rotation.x -= 0.17 * recoil
        rig.head.rotation.x += 0.27 * dread
        rig.head.rotation.y += 0.29 * recoil * Math.sin(index * 2.17)
        rig.head.rotation.z += 0.09 * recoil * Math.sin(index)
      },
    })
    settleOn(model.root, model.joints.feet)
    stillFeet(cast, yaw)
    if (id === 'paku' || id === 'sheera') {
      reach(cast, {
        side: 0,
        point: rig.head.localToWorld(new THREE.Vector3(-0.052, -0.139, 0.146)),
        weight: dread * 0.87,
      })
    }
    const line =
      id === 'nobunaga' ? voice[15] : id === 'phinks' ? voice[4] : id === 'sharl' ? voice[1] : 0
    express(actor, t, {
      jaw: line ?? 0,
      eye: 0.92 + 0.39 * dread,
      brow: -0.31 - 0.44 * dread,
      frown: 0.16 + 0.53 * dread,
      mouthPress: 0.4 * recoil,
      pallor: 0.22 * dread,
    })
  }
}

function discoveryCamera(camera: THREE.PerspectiveCamera, stage: Discovery, t: number) {
  const { grove } = stage
  if (t < 2.57) {
    camera.position.set(0.91, 4.1, -11.34)
    camera.lookAt(-1.29, 3.98, -13.54)
    return 34
  }
  if (t < release)
    return portrait(camera, grove.kuroro, { x: 0.2, z: -1.46, height: 0.14, lens: 45 })
  if (t < 5.71) {
    camera.position.set(1.22, 1.21, -11.94)
    camera.lookAt(-0.72, lerp(1.53, 0.58, smoothstep(t, release, 5.45)), -13.03)
    return 29
  }
  if (t < 22.25) {
    camera.position.set(-1.89, 0.78, -14.16)
    camera.lookAt(-0.83, 0.55, -12.84)
    return 45
  }
  if (t < 24.3) return portrait(camera, grove.uvo, { x: -1.21, z: 0.42, height: 0.02, lens: 51 })
  if (t < 27.08)
    return portrait(camera, grove.nobunaga, { x: 0.05, z: -1.62, height: 0.09, lens: 47 })
  if (t < 31.65) {
    const actor = t < 29.24 ? grove.phinks : grove.sharl
    return portrait(camera, actor, { x: 0.16, z: -1.53, height: -0.05, lens: 46 })
  }
  if (t < 32.95) {
    const paper = stage.note
    const drift = smoothstep(t, 31.65, 32.95)
    camera.position.copy(
      paper.localToWorld(new THREE.Vector3(0.07 - 0.09 * drift, 0.021, 0.87 - 0.035 * drift)),
    )
    camera.lookAt(paper.position)
    return 43
  }
  if (t < 36.92 || (t > 41.06 && t < 43.26))
    return portrait(camera, grove.uvo, { x: -1.06, z: 0.54, height: -0.1, lens: 49 })
  if (t < 47.15)
    return portrait(camera, grove.kuroro, { x: -0.34, z: -0.92, height: 0.15, lens: 57 })
  camera.position.set(-1.36, 2.45, -16.61)
  camera.lookAt(-0.39, 0.87, -12.12)
  return 40
}

export function prepareDiscovery() {
  const stage = setupDiscovery()
  return {
    camera: (camera: THREE.PerspectiveCamera, time: number) =>
      discoveryCamera(camera, stage, time - 720),
    scene: () => stage.scene,
    feed(renderer: THREE.WebGLRenderer, time: number) {
      const t = time - 720
      renderer.toneMappingExposure =
        0.8 - 0.16 * smoothstep(t, 0, 5.72) - 0.13 * smoothstep(t, 13.43, 14.02)
      stage.veil.material.uniforms.strength.value =
        0.44 + 0.4 * accent(t, [13.3, 14.23, 21.82, 25.11])
    },
    play(time: number, voice: Voice) {
      const t = time - 720
      rainAt(stage.rain, t + 78.9)
      stage.note.visible = true
      stage.paperLight.visible = t >= 31.65 && t < 32.95
      bagMotion(stage, t)
      playWitnesses(stage.grove, t, voice)
      playUvo(stage, t, voice)
      playKuroro(stage, t, voice)
    },
  }
}

const uvoToKuroro: Parameters<typeof pacePaku>[2]['route'] = {
  keys: [
    [2.74, 0.97, -13.43, 0, 0],
    [4.33, 0.38, -13.04, -0.44, 0.24],
    [5.66, -0.05, -12.73, 0, 0],
  ],
  contacts: [2.78, 3.21, 3.64, 4.07, 4.5, 4.92, 5.36, 5.71],
  rush: [90, 91, 92, 93],
  heading: [-0.46, -1.97],
}

export function prepareDiscoveryAftermath() {
  const stage = setupDiscovery()
  return {
    scene: stage.scene,
    camera(camera: THREE.PerspectiveCamera, t: number) {
      if (t < 2.67) return discoveryCamera(camera, stage, 49.98)
      if (t < 4.73) {
        const { position } = stage.grove.kuroro.cast.model.root
        camera.position.set(-1.95, 0.62, -13.49)
        camera.lookAt(position.x, 0.69, position.z - 0.16)
        return 44
      }
      const dolly = smoothstep(t, 4.72, 8.82)
      camera.position.set(0.56 + 0.21 * dolly, 1.24 + 0.22 * dolly, -14.92 - 0.43 * dolly)
      camera.lookAt(-0.57, 0.81, -12.65)
      return 46
    },
    play(t: number, voice: Voice) {
      const current = 50 + t
      rainAt(stage.rain, current + 78.9)
      bagMotion(stage, current)
      playWitnesses(stage.grove, current, [])
      playKuroro(stage, current, [])
      playUvo(stage, current, voice)
      if (t < 2.74) return
      const {
        grove: { uvo },
        fold,
      } = stage
      const { cast } = uvo
      pacePaku(cast, t, { route: uvoToKuroro, glance: 0, relaxedWalk: true })
      const kneel = smoothstep(t, 4.91, 6.05)
      const feet = cast.model.joints.feet.map((foot) => foot.getWorldPosition(new THREE.Vector3()))
      cast.model.root.position.y -= 0.44 * kneel
      cast.rig.figure.rotation.x += 0.33 * kneel
      cast.rig.head.rotation.x += 0.28 * kneel
      for (const [side, point] of feet.entries()) {
        placeKuroroFoot(cast, { point, yaw: cast.model.root.rotation.y, pitch: 0 }, side)
      }
      reach(cast, {
        side: 0,
        point: fold.bundle.position.clone().add(new THREE.Vector3(0.26, 0.07, 0.065)),
        weight: kneel * 0.93,
      })
      express(uvo, t, { jaw: voice[3] ?? 0, brow: -0.68, gazeY: -0.29, eye: 0.86, frown: 0.4 })
    },
  }
}
