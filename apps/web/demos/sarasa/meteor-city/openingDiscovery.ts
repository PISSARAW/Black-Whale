import * as THREE from 'three'
import { settleOn } from '../../succession-opening/onirique/contact'
import { humanHandRig } from '../../../src/lib/tour/humanHandRig'
import { placeKuroroFoot } from './kuroroFootPlacement'
import { prepareClearing, rainAt } from './openingForestSearch'
import { accent, pacePaku } from './openingInvitationMotion'
import { express, reach, stillFeet } from './openingScreeningDay'
import { box } from './openingSet'
import { portrait } from './openingTroupeBeginningsCamera'

type Voice = readonly (number | undefined)[]
type Clearing = ReturnType<typeof prepareClearing>
const { smoothstep, lerp } = THREE.MathUtils
const release = 3.70
const caught = 4.42
const opening = 12.02
const notice = 13.62
const bagX = -.74
const bagZ = -13.42
const marks = {
  paku: [-1.25, -10.16], sheera: [-1.84, -9.93], phinks: [.55, -10.02],
  feitan: [1.31, -9.53], franklin: [-.66, -8.97], nobunaga: [.06, -9.34],
  sharl: [.93, -8.97], machi: [-2.27, -9.38],
} as const

const approach: Parameters<typeof pacePaku>[2]['route'] = {
  keys: [[0, -.77, -11.10, 0, -.43], [1.62, -.78, -12.11, 0, -.63], [3.27, -.76, -12.99, 0, 0]],
  contacts: [.05, .49, .91, 1.34, 1.77, 2.19, 2.62, 3.10, 3.36],
  rush: [90, 91, 92, 93], heading: [Math.PI, Math.PI],
}

function makeFold() {
  const bundle = new THREE.Group()
  const cloth = new THREE.MeshStandardMaterial({ color: 0x242c2e, roughness: .86, side: THREE.DoubleSide })
  const dark = new THREE.MeshStandardMaterial({ color: 0x0d1113, roughness: .93, side: THREE.DoubleSide })
  const body = new THREE.Mesh(new THREE.SphereGeometry(.31, 32, 18), cloth)
  body.scale.set(1, .53, .85)
  body.position.y = -.14
  const hole = new THREE.Mesh(new THREE.CircleGeometry(.21, 32), dark)
  hole.rotation.x = -Math.PI / 2
  hole.scale.y = .79
  const edge = new THREE.Mesh(new THREE.TorusGeometry(.214, .021, 9, 36), cloth)
  edge.rotation.x = -Math.PI / 2
  edge.scale.y = .80
  const flaps = [-1, 1].map((side) => {
    const hinge = new THREE.Group()
    hinge.position.x = side * .17
    const fabric = new THREE.Mesh(new THREE.SphereGeometry(.16, 20, 10), cloth)
    fabric.position.set(-side * .085, .002, 0)
    fabric.scale.set(.91, .095, .92)
    hinge.add(fabric)
    bundle.add(hinge)
    return hinge
  })
  bundle.add(body, hole, edge)
  bundle.scale.setScalar(.85)
  return { bundle, flaps }
}

function prepareVignette() {
  const material = new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false,
    uniforms: { strength: { value: .4 } },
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
  set.scene.fog = new THREE.FogExp2(0x1d2b30, .091)
  set.sky.color.setHex(0x91acb3)
  set.sky.groundColor.setHex(0x223135)
  set.sky.intensity = .68
  set.key.color.setHex(0x94b8c5)
  set.key.position.set(1.54, 6.50, -9.7)
  set.key.intensity = .58
  const rim = new THREE.DirectionalLight(0xa6c9d2, .95)
  rim.position.set(-4.0, 5.75, -16.3)
  const bounce = new THREE.PointLight(0x8097a4, 2.0, 4.6, 1.56)
  bounce.position.set(.13, 1.78, -14.75)
  const groundWet = new THREE.Mesh(new THREE.CircleGeometry(1.0, 46),
    new THREE.MeshStandardMaterial({ color: 0x2a3d42, roughness: .34, transparent: true, opacity: .73 }))
  groundWet.rotation.x = -Math.PI / 2
  groundWet.position.set(-.42, .014, -13.09)
  groundWet.scale.set(1.2, 1.07, 1)
  const fold = makeFold()
  const ropeEnd = box([.024, .67, .021], [bagX, 3.65, bagZ], 0x554e3e)
  const sheath = set.bag.children.find((part) => part.position.y === .445)
  if (sheath) sheath.visible = false
  const paperLight = new THREE.PointLight(0xb2c1ca, .23, .79, 2)
  paperLight.position.copy(set.note.localToWorld(new THREE.Vector3(.12, .09, .29)))
  paperLight.visible = false
  const veil = prepareVignette()
  set.scene.add(rim, bounce, fold.bundle, ropeEnd, groundWet, paperLight, veil)
  return { ...set, fold, ropeEnd, paperLight, veil }
}

type Discovery = ReturnType<typeof setupDiscovery>

function bagMotion({ bag, fold, ropeEnd }: Discovery, t: number) {
  const fall = THREE.MathUtils.clamp((t - release) / (caught - release), 0, 1)
  const weight = .62 * smoothstep(t, caught, 4.76) + .38 * smoothstep(t, 4.78, 5.6)
  const unlock = smoothstep(t, opening, 13.65)
  const cover = smoothstep(t, 46.7, 48.8)
  const x = bagX + .035 * (1 - fall) * Math.sin(t * 3.14)
  const y = lerp(3.12, 1.14, fall ** 2) - .89 * weight
  bag.position.set(x, y, bagZ + .29 * weight)
  bag.rotation.set(.16 * fall + .85 * weight, -.10 * fall, .055 * Math.sin(t * 4) * (1 - fall))
  bag.scale.set(.84 + .15 * weight, .90 - .45 * weight, .86 + .11 * weight)
  bag.visible = t < opening
  ropeEnd.rotation.z = .15 * Math.sin(t * 7) * accent(t, [release - .03, release + .07, 4.28, 4.8])
  ropeEnd.visible = t < 6.25
  const gape = unlock * (1 - .89 * cover)
  fold.bundle.visible = t >= opening
  fold.bundle.position.set(x, .239 + .012 * unlock, bag.position.z)
  fold.bundle.rotation.set(.075, .15, -.03)
  fold.flaps.forEach((hinge, index) => {
    hinge.rotation.z = (index ? 1 : -1) * (.93 * gape)
  })
}

function playKuroro(stage: Discovery, t: number, voice: Voice) {
  const { grove: { kuroro }, bag, fold, tears } = stage
  const { cast } = kuroro
  const { model, rig } = cast
  const brace = smoothstep(t, 3.03, 3.68)
  const impact = smoothstep(t, caught - .02, 4.73)
  const sit = smoothstep(t, 4.74, 5.57)
  const step = smoothstep(t, 4.43, 4.99)
  const load = accent(t, [4.25, 4.62, 4.86, 5.55])
  const untie = accent(t, [7.05, 8.19, 11.46, 12.28])
  const flinch = accent(t, [13.35, 13.63, 13.81, 14.19])
  const see = smoothstep(t, notice - .08, notice + .27)
  const lock = accent(t, [13.53, 14.07, 16.65, 17.12])
  const grief = smoothstep(t, 16.52, 20.48)
  const recoil = smoothstep(t, 17.17, 18.19)
  const steady = smoothstep(t, 36.88, 38.56)
  const close = smoothstep(t, 46.66, 48.62)
  const breath = accent(t, [16.95, 17.19, 17.37, 17.78])
    + .53 * accent(t, [19.25, 19.55, 19.76, 20.28])
    + .36 * accent(t, [22.40, 22.62, 22.83, 23.23])

  pacePaku(cast, Math.min(t, 3.27), { route: approach, glance: 0, relaxedWalk: true })
  const footPins = model.joints.feet.map((foot) => foot.getWorldPosition(new THREE.Vector3()))
  model.root.position.y -= .060 * brace + .27 * impact + .26 * sit + .038 * grief
  model.root.position.x -= .074 * impact * (1 - .45 * sit)
  model.root.position.z += .11 * impact + .235 * sit + .066 * recoil
  rig.figure.rotation.x += .095 * brace + .31 * load + .31 * sit + .15 * untie - .23 * see + .09 * breath
  rig.figure.rotation.z -= .13 * load + .046 * sit - .12 * recoil
  rig.torso.rotation.x += .039 * breath - .12 * lock
  rig.head.rotation.x += -.23 * brace + .32 * load + .24 * untie - .095 * flinch + .11 * grief
  rig.head.rotation.y += -.13 * recoil + .27 * steady
  rig.head.rotation.z += .07 * load - .08 * recoil + .044 * breath

  if (t >= 3.27) {
    for (const [side, point] of footPins.entries()) {
      if (side === 1) {
        point.x -= .113 * step
        point.z += .282 * step
        point.y += .083 * Math.sin(Math.PI * step)
      }
      placeKuroroFoot(cast, { point, yaw: Math.PI - (side ? .18 * step : 0), pitch: 0 }, side)
    }
  }

  for (const side of [0, 1]) {
    const sign = side ? -1 : 1
    const target = bag.localToWorld(new THREE.Vector3(sign * .23, -.255, .09))
    target.y = Math.min(1.09, target.y)
    target.x -= .046 * sign * untie
    if (t >= opening) {
      target.copy(fold.bundle.position).add(new THREE.Vector3(sign * (.154 + .039 * see), .056, .106))
    }
    const tremor = see * (.26 + .74 * breath) * (1 - .94 * lock)
    target.y += .012 * Math.sin(t * 19 + side * .6) * tremor
    target.x += .006 * Math.sin(t * 23 + side) * tremor
    if (side === 1) {
      const mud = new THREE.Vector3(-1.11, .073, -12.56)
      target.lerp(mud, .97 * recoil * (1 - close))
    }
    reach(cast, { side, point: target, weight: brace * (.99 - .045 * recoil) })
    humanHandRig(model.joints.hands[side])?.pose('fist',
      .81 * impact * (1 - .56 * see) * (side ? 1 - .94 * recoil : 1))
  }

  tears.forEach((trace) => {
    trace.visible = grief > .04
    trace.material.opacity = grief * .85
  })
  const catchBreath = accent(t, [13.48, 13.66, 13.81, 14.09])
  const refocus = accent(t, [18.02, 18.19, 18.39, 18.95])
  express(kuroro, lerp(t, 14.41, lock), {
    jaw: Math.max(voice[2] ?? 0, .26 * catchBreath + .19 * breath + .06 * grief),
    brow: -.45 - .45 * see + .24 * steady, lift: .018 * see,
    eye: .97 + .57 * see - .35 * grief - .22 * refocus, gazeY: -.58 * untie - .54 * see + .33 * steady,
    mouthPress: .25 * (1 - see) + .46 * lock, frown: .19 + .52 * see,
    mouthSkew: -.10 * grief + .12 * breath, tremble: .52 * grief, tears: .99 * grief, pallor: .60 * see,
  })
}

function playUvo(stage: Discovery, t: number, voice: Voice) {
  const { grove: { uvo }, ropeEnd } = stage
  const { cast } = uvo
  const { model, rig } = cast
  const high = t < 6.82
  const look = smoothstep(t, 13.40, 16.65)
  const settle = smoothstep(t, 20.90, 23.11)
  const faceKuroro = smoothstep(t, 31.7, 33.65)
  const highYaw = 1.36
  const groundYaw = lerp(-1.06, -.46, faceKuroro)
  model.root.position.set(high ? -1.67 : .97, high ? 3.29 : 0, high ? -13.60 : -13.43)
  model.root.rotation.y = high ? highYaw : groundYaw
  model.animate(t + 720, 'idle', {
    motion() {
      rig.figure.rotation.x += high ? .59 : .14 + .19 * settle
      rig.head.rotation.x += high ? .32 : .29 * look - .15 * faceKuroro
      rig.head.rotation.y += high ? .23 : -.42 * look + .23 * faceKuroro
      rig.legs.forEach((leg, side) => {
        leg.rotation.x += high ? -.88 : -.24 * settle
        rig.knees[side].rotation.x += high ? 1.15 : .31 * settle
      })
    },
  })
  if (!high) {
    settleOn(model.root, model.joints.feet)
    stillFeet(cast, groundYaw)
  }
  if (high) {
    reach(cast, { side: 1, point: ropeEnd.position.clone().add(new THREE.Vector3(-.07, .23, .008)), weight: .93 })
  } else {
    const at = rig.head.localToWorld(new THREE.Vector3(-.17, -.22, .15))
    reach(cast, { side: 0, point: at, weight: accent(t, [16.97, 18.21, 20.95, 23.37]) * .84 })
  }
  express(uvo, t, { jaw: voice[3] ?? 0, brow: -.42 - .30 * look, eye: .92 + .42 * look,
    frown: .27 + .44 * look, gazeY: -.36 * look, pallor: .24 * look })
}

function playWitnesses(grove: Clearing['grove'], t: number, voice: Voice) {
  grove.salassa.cast.model.root.visible = false
  for (const [index, id] of (Object.keys(marks) as Array<keyof typeof marks>).entries()) {
    const actor = grove[id]
    const { cast } = actor
    const { model, rig } = cast
    const [x, z] = marks[id]
    const recoil = accent(t, [20.60 + .23 * index, 21.23 + .20 * index, 23.5 + .13 * index, 34.04])
    const dread = smoothstep(t, 14.09 + .24 * index, 27.1 + .16 * index)
    const yaw = Math.atan2(bagX - x, bagZ - z)
    model.root.position.set(x, 0, z)
    model.root.rotation.y = yaw
    model.animate(t + 720 + index * .11, 'idle', {
      motion() {
        rig.figure.rotation.x -= .17 * recoil
        rig.head.rotation.x += .27 * dread
        rig.head.rotation.y += .29 * recoil * Math.sin(index * 2.17)
        rig.head.rotation.z += .09 * recoil * Math.sin(index)
      },
    })
    settleOn(model.root, model.joints.feet)
    stillFeet(cast, yaw)
    if (id === 'paku' || id === 'sheera') {
      reach(cast, { side: 0, point: rig.head.localToWorld(new THREE.Vector3(-.052, -.139, .146)), weight: dread * .87 })
    }
    const line = id === 'nobunaga' ? voice[15] : id === 'phinks' ? voice[4] : id === 'sharl' ? voice[1] : 0
    express(actor, t, { jaw: line ?? 0, eye: .92 + .39 * dread, brow: -.31 - .44 * dread,
      frown: .16 + .53 * dread, mouthPress: .40 * recoil, pallor: .22 * dread })
  }
}

function discoveryCamera(camera: THREE.PerspectiveCamera, stage: Discovery, t: number) {
  const { grove } = stage
  if (t < 2.57) {
    camera.position.set(.91, 4.10, -11.34)
    camera.lookAt(-1.29, 3.98, -13.54)
    return 34
  }
  if (t < release) return portrait(camera, grove.kuroro, { x: .20, z: -1.46, height: .14, lens: 45 })
  if (t < 5.71) {
    camera.position.set(1.22, 1.21, -11.94)
    camera.lookAt(-.72, lerp(1.53, .58, smoothstep(t, release, 5.45)), -13.03)
    return 29
  }
  if (t < 22.25) {
    camera.position.set(-1.89, .78, -14.16)
    camera.lookAt(-.83, .55, -12.84)
    return 45
  }
  if (t < 24.30) return portrait(camera, grove.uvo, { x: -1.21, z: .42, height: .02, lens: 51 })
  if (t < 27.08) return portrait(camera, grove.nobunaga, { x: .05, z: -1.62, height: .09, lens: 47 })
  if (t < 31.65) {
    const actor = t < 29.24 ? grove.phinks : grove.sharl
    return portrait(camera, actor, { x: .16, z: -1.53, height: -.05, lens: 46 })
  }
  if (t < 32.95) {
    const paper = stage.note
    const drift = smoothstep(t, 31.65, 32.95)
    camera.position.copy(paper.localToWorld(new THREE.Vector3(.07 - .09 * drift, .021, .87 - .035 * drift)))
    camera.lookAt(paper.position)
    return 43
  }
  if (t < 36.92 || (t > 41.06 && t < 43.26))
    return portrait(camera, grove.uvo, { x: -1.06, z: .54, height: -.10, lens: 49 })
  if (t < 47.15)
    return portrait(camera, grove.kuroro, { x: -.34, z: -.92, height: .15, lens: 57 })
  camera.position.set(-1.36, 2.45, -16.61)
  camera.lookAt(-.39, .87, -12.12)
  return 40
}

export function prepareDiscovery() {
  const stage = setupDiscovery()
  return {
    camera: (camera: THREE.PerspectiveCamera, time: number) => discoveryCamera(camera, stage, time - 720),
    scene: () => stage.scene,
    feed(renderer: THREE.WebGLRenderer, time: number) {
      const t = time - 720
      renderer.toneMappingExposure = .80 - .16 * smoothstep(t, 0, 5.72) - .13 * smoothstep(t, 13.43, 14.02)
      stage.veil.material.uniforms.strength.value = .44 + .40 * accent(t, [13.30, 14.23, 21.82, 25.11])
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
  keys: [[2.74, .97, -13.43, 0, 0], [4.33, .38, -13.04, -.44, .24], [5.66, -.05, -12.73, 0, 0]],
  contacts: [2.78, 3.21, 3.64, 4.07, 4.50, 4.92, 5.36, 5.71], rush: [90, 91, 92, 93], heading: [-.46, -1.97],
}

export function prepareDiscoveryAftermath() {
  const stage = setupDiscovery()
  return {
    scene: stage.scene,
    camera(camera: THREE.PerspectiveCamera, t: number) {
      if (t < 2.67) return discoveryCamera(camera, stage, 49.98)
      if (t < 4.73) {
        const { position } = stage.grove.kuroro.cast.model.root
        camera.position.set(-1.95, .62, -13.49)
        camera.lookAt(position.x, .69, position.z - .16)
        return 44
      }
      const dolly = smoothstep(t, 4.72, 8.82)
      camera.position.set(.56 + .21 * dolly, 1.24 + .22 * dolly, -14.92 - .43 * dolly)
      camera.lookAt(-.57, .81, -12.65)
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
      const { grove: { uvo }, fold } = stage
      const { cast } = uvo
      pacePaku(cast, t, { route: uvoToKuroro, glance: 0, relaxedWalk: true })
      const kneel = smoothstep(t, 4.91, 6.05)
      const feet = cast.model.joints.feet.map((foot) => foot.getWorldPosition(new THREE.Vector3()))
      cast.model.root.position.y -= .44 * kneel
      cast.rig.figure.rotation.x += .33 * kneel
      cast.rig.head.rotation.x += .28 * kneel
      for (const [side, point] of feet.entries()) {
        placeKuroroFoot(cast, { point, yaw: cast.model.root.rotation.y, pitch: 0 }, side)
      }
      reach(cast, { side: 0, point: fold.bundle.position.clone().add(new THREE.Vector3(.26, .07, .065)), weight: kneel * .93 })
      express(uvo, t, { jaw: voice[3] ?? 0, brow: -.68, gazeY: -.29, eye: .86, frown: .40 })
    },
  }
}
