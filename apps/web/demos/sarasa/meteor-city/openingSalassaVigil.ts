import * as THREE from 'three'
import { SKIN_TIME, wrapInAura } from '../../../src/lib/tour/humanAuraSkin'
import { settleOn } from '../../succession-opening/onirique/contact'
import { buildSupporting } from './cast/castModel'
import { buildMourningFlowers } from './cast/ensembleSupporting'
import { namedSupporting } from './cast/namedSupporting'
import { buildChurch } from './church'
import { prepareDiscoveryAftermath } from './openingDiscovery'
import { rainAt } from './openingForestSearch'
import { accent } from './openingInvitationMotion'
import { addInvitationActor } from './openingInvitationStreet'
import { express, reach, stillFeet } from './openingScreeningDay'
import { box, tape } from './openingSet'
import { makeTroupe } from './openingTroupeBeginnings'
import { portrait } from './openingTroupeBeginningsCamera'

type Voice = readonly (number | undefined)[]
type Actor = ReturnType<typeof addInvitationActor>
const { smoothstep, lerp } = THREE.MathUtils
const forestCut = 8.83
const interiorCut = 11.84
const annexCut = 31.32
const casketAt = new THREE.Vector3(0, .87, -5.35)
const tapeAt = new THREE.Vector3(.53, 1.09, -5.14)
const heartAt = new THREE.Vector3(-.26, 1.081, -5.16)

const marks = {
  kuroro: [-.46, -4.53], uvo: [1.32, -5.16], paku: [-1.77, -5.07], sheera: [-1.69, -5.71],
  machi: [1.20, -4.60], phinks: [.85, -3.50], feitan: [.49, -2.83], franklin: [-.65, -2.90],
  sharl: [.24, -2.22], nobunaga: [-.68, -3.85],
} as const

function candle(x: number, y: number, z: number) {
  const root = new THREE.Group()
  root.position.set(x, y, z)
  const base = new THREE.Mesh(new THREE.CylinderGeometry(.076, .105, .055, 13),
    new THREE.MeshStandardMaterial({ color: 0x746451, roughness: .65 }))
  const wax = new THREE.Mesh(new THREE.CylinderGeometry(.026, .031, .22, 12),
    new THREE.MeshStandardMaterial({ color: 0xe2d3b5, roughness: .87 }))
  wax.position.y = .137
  const flame = new THREE.Mesh(new THREE.SphereGeometry(.021, 10, 8),
    new THREE.MeshBasicMaterial({ color: 0xffc66f }))
  flame.position.y = .269
  flame.scale.set(.55, 1.55, .50)
  root.add(base, wax, flame)
  return { root, flame }
}

function casket() {
  const root = new THREE.Group()
  root.position.copy(casketAt)
  root.add(
    box([1.98, .16, .69], [0, -.32, 0], 0x473b37),
    box([1.89, .048, .59], [0, -.142, 0], 0xc3b5aa),
    box([1.98, .20, .06], [0, -.044, -.336], 0x705349),
    box([1.98, .20, .06], [0, -.044, .336], 0x705349),
    box([.072, .20, .675], [-.955, -.048, 0], 0x705349),
    box([.072, .20, .675], [.955, -.048, 0], 0x705349),
  )
  for (const x of [-.66, .66]) {
    root.add(box([.13, .46, .73], [x, -.623, 0], 0x3e322d))
  }
  const pillow = new THREE.Mesh(new THREE.SphereGeometry(.22, 24, 16),
    new THREE.MeshStandardMaterial({ color: 0xb9ada7, roughness: 1 }))
  pillow.position.set(-.56, -.066, 0)
  pillow.scale.set(1.0, .32, 1.15)
  root.add(pillow)
  const shroud = new THREE.Mesh(new THREE.SphereGeometry(.67, 25, 16),
    new THREE.MeshStandardMaterial({ color: 0xc7bdb1, roughness: .94 }))
  shroud.position.set(.283, .027, .001)
  shroud.scale.set(1.015, .212, .444)
  root.add(shroud)
  return root
}

function prepareChurchVigil() {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x243139)
  scene.fog = new THREE.FogExp2(0x39464c, .055)
  const church = buildChurch()
  const grove = makeTroupe(scene)
  const rizole = addInvitationActor(scene, buildSupporting(namedSupporting.find(({ id }) => id === 'lisores')!))
  const renkon = addInvitationActor(scene, buildSupporting(namedSupporting.find(({ id }) => id === 'renko')!))
  const candles = [-1.19, -.77, .77, 1.19].map((x, i) => candle(x, .92, -5.61 + .54 * (i % 2)))
  const rear = new THREE.DirectionalLight(0x90b1c8, .45)
  rear.position.set(1.5, 6.8, 8.3)
  const cool = new THREE.HemisphereLight(0x9caeb8, 0x392c34, 1.08)
  const warm = new THREE.PointLight(0xf3bd91, 8.3, 6.1, 1.75)
  warm.position.set(-.6, 1.60, -4.92)
  const annex = new THREE.PointLight(0xc0c1db, 7.2, 7.5, 1.55)
  annex.position.set(7.10, 2.7, 10.36)
  const cassette = tape()
  const heart = grove.salassa.cast.model.root.getObjectByName('salassa-heart-bag')!.clone(true)
  const coffin = casket()
  for (const [index, [x, z]] of [[-1.11, -4.87], [1.13, -5.58], [-.74, -5.70], [-.92, -4.78]].entries()) {
    const flowers = buildMourningFlowers()
    flowers.rotation.set(1.37, .1 * index, -.23 * index)
    flowers.position.set(x, .25 + .15 * (index % 2), z)
    scene.add(flowers)
  }
  const ten = wrapInAura(THREE, renkon.cast.rig.figure, { colour: 0xb9cfe5, level: 'ten' })
  ten.forEach((mesh) => { mesh.visible = false })
  scene.add(church, coffin, ...candles.map(({ root }) => root), cool, warm, rear, annex, cassette, heart)
  return { scene, grove, rizole, renkon, candles, warm, cassette, heart, ten }
}

type Vigil = ReturnType<typeof prepareChurchVigil>

function playRestingSalassa(actor: Actor) {
  const { cast } = actor
  const { model, rig } = cast
  model.root.position.set(.62, .897, casketAt.z)
  model.root.rotation.set(-Math.PI / 2, Math.PI / 2, 0, 'YXZ')
  model.animate(790, 'idle', {
    motion() {
      rig.figure.rotation.set(0, 0, 0)
      rig.head.rotation.set(0, 0, 0)
      rig.legs.forEach((leg, index) => {
        leg.visible = false
        leg.rotation.set(0, 0, 0)
        rig.knees[index].rotation.set(0, 0, 0)
      })
    },
  })
  const bag = model.root.getObjectByName('salassa-heart-bag')
  const strap = model.root.getObjectByName('salassa-bag-strap')
  if (bag) bag.visible = false
  if (strap) strap.visible = false
  express(actor, 0, { eye: .012, brow: .01, jaw: 0, smile: .08, mouthPress: .76, pallor: .17 })
}

function attendantPose(actor: Actor, mark: readonly [number, number, number], { t, jaw, tilt = 0 }: {
  t: number; jaw: number; tilt?: number
}) {
  const { cast } = actor
  const { model, rig } = cast
  const [x, z, yaw] = mark
  model.root.position.set(x, .03, z)
  model.root.rotation.y = yaw
  model.animate(t + 770, 'idle', {
    motion() {
      rig.head.rotation.x += tilt
      rig.head.rotation.z += .06 * tilt
    },
  })
  settleOn(model.root, model.joints.feet, .027)
  stillFeet(cast, yaw)
  express(actor, t, { jaw, eye: .91, brow: -.30, frown: .20, gazeY: -.22 })
}

function playNave(stage: Vigil, t: number, voice: Voice) {
  const { grove, rizole, renkon, candles, warm, cassette, heart, ten } = stage
  const outside = t < interiorCut
  const inAnnex = t >= annexCut
  const wake = 1 - smoothstep(t, 30.95, annexCut)
  const bow = accent(t, [14.55, 16.65, 17.68, 18.28])
  const offer = smoothstep(t, 26.12, 28.63)
  const withdraw = smoothstep(t, 28.72, 30.48)
  const eyesDown = smoothstep(t, 15.92, 17.78)
  const layHeart = smoothstep(t, 15.72, 17.31)
  const releaseHeart = smoothstep(t, 17.42, 18.17)
  playRestingSalassa(grove.salassa)
  for (const [index, id] of (Object.keys(marks) as Array<keyof typeof marks>).entries()) {
    const actor = grove[id]
    const [x,z] = marks[id]
    const { cast } = actor
    const { model, rig } = cast
    const ceremony = id === 'machi' && inAnnex
    model.root.visible = !outside && (!inAnnex || ceremony)
    const yaw = ceremony ? .55 : Math.atan2(-x, casketAt.z - z)
    model.root.position.set(ceremony ? 6.45 : x, 0, ceremony ? 10.14 : z)
    model.root.rotation.y = yaw
    model.animate(t + 770 + index * .15, 'idle', {
      motion() {
        rig.figure.rotation.x += (id === 'kuroro' ? .18 * bow + .06 * eyesDown : .061)
        rig.head.rotation.x += ceremony ? -.19 : .23 * eyesDown + (id === 'uvo' ? .28 * offer * (1 - withdraw) : 0)
        rig.head.rotation.y += id === 'machi' ? .24 * smoothstep(t, 21.63, 24.9) : 0
      },
    })
    settleOn(model.root, model.joints.feet, .029)
    stillFeet(cast, yaw)
    if (id === 'kuroro' && t >= 14.8 && !inAnnex) {
      const hold = rig.torso.localToWorld(new THREE.Vector3(.14, -.19, .23))
      reach(cast, { side: 1, point: hold.lerp(heartAt, layHeart), weight: accent(t, [14.8, 15.34, 17.42, 18.17]) })
    }
    if (id === 'uvo' && t >= 25.17 && !inAnnex) {
      const palm = rig.torso.localToWorld(new THREE.Vector3(.11, -.22, .21))
      const bent = smoothstep(t, 25.32, 26.18) * (1 - withdraw)
      reach(cast, { side: 1, point: palm.lerp(tapeAt.clone().add(new THREE.Vector3(.039, -.016, -.026)), offer), weight: bent })
    }
    express(actor, t, { jaw: id === 'machi' ? voice[12] ?? 0 : 0,
      eye: .91 - .13 * eyesDown * wake, brow: -.33, frown: .22 + .26 * eyesDown,
      tears: (id === 'kuroro' ? .63 : id === 'paku' || id === 'sheera' ? .58 : .09) * eyesDown })
  }
  grove.salassa.cast.model.root.visible = !outside && !inAnnex
  rizole.cast.model.root.visible = !outside && !inAnnex
  renkon.cast.model.root.visible = !outside
  attendantPose(rizole, [-1.16, -5.77, 1.60], { t, jaw: voice[5] ?? 0, tilt: .10 })
  attendantPose(renkon, inAnnex ? [7.03, 11.31, -2.69] : [1.24, 6.75, -2.87],
    { t, jaw: voice[18] ?? 0, tilt: .12 + .25 * smoothstep(t, 39.83, 41.11) })
  heart.visible = t >= 14.83 && !inAnnex
  const fingers = grove.kuroro.cast.model.joints.hands[1].getWorldPosition(new THREE.Vector3())
  heart.position.copy(fingers.add(new THREE.Vector3(-.033, -.047, -.013))).lerp(heartAt, Math.max(layHeart, releaseHeart))
  heart.rotation.set(-1.14 - .43 * layHeart, .06, -.25)
  cassette.visible = t >= 25.17 && !inAnnex
  const hand = grove.uvo.cast.model.joints.hands[1].getWorldPosition(new THREE.Vector3())
  cassette.position.copy(hand).lerp(tapeAt, offer)
  cassette.rotation.set(-1.12 - .45 * offer, -.33, .16 * (1 - offer), 'YXZ')
  const throughMachi = t >= 36.99 && t < 43.59
  ten.forEach((mesh) => { mesh.visible = throughMachi })
  SKIN_TIME.value = t
  warm.intensity = 8.3 + .26 * Math.sin(t * 9.4) + .21 * Math.sin(t * 14.22)
  candles.forEach(({ flame }, index) => {
    flame.scale.y = 1.49 + .19 * Math.sin(t * 11.18 + index * .73)
  })
}

function vigilCamera(camera: THREE.PerspectiveCamera, stage: Vigil, t: number) {
  const { grove, renkon } = stage
  if (t < interiorCut) {
    const glide = smoothstep(t, forestCut, interiorCut)
    camera.position.set(-3.44 + .50 * glide, 2.46, 18.64 - .88 * glide)
    camera.lookAt(-.22, 4.82, 6.73)
    return 32
  }
  if (t < 16.08) {
    const dolly = smoothstep(t, 11.84, 16.08)
    camera.position.set(.02, 2.36 - .10 * dolly, 6.62 - .64 * dolly)
    camera.lookAt(0, 1.18, -5.31)
    return 40
  }
  if (t < 20.48) {
    camera.position.set(-1.39, 2.16, -3.64)
    camera.lookAt(-.38, 1.09, -5.20)
    return 43
  }
  if (t < 25.32) {
    const hold = smoothstep(t, 20.48, 25.32)
    camera.position.set(.28 + .11 * hold, 2.70 - .10 * hold, -7.52)
    camera.lookAt(-.25, 1.18, -4.58)
    return 46
  }
  if (t < annexCut) {
    const hold = smoothstep(t, 25.32, annexCut)
    camera.position.set(2.56 - .32 * hold, 1.78 + .13 * hold, -3.92)
    camera.lookAt(.40, 1.08, -5.30)
    return 41
  }
  if (t < 36.99) {
    camera.position.set(8.68, 1.53, 10.53)
    camera.lookAt(6.75, 1.28, 10.65)
    return 39
  }
  if (t > 48.11) return portrait(camera, grove.machi, { x: .86, z: .63, height: .04, lens: 49 })
  if (t < 40.55) {
    camera.position.set(5.96, 1.74, 9.72)
    camera.lookAt(6.98, 1.53, 11.28)
    return 37
  }
  return portrait(camera, renkon, { x: -.71, z: -1.11, height: -.08, lens: 45 })
}

export function prepareSalassaVigil() {
  const forest = prepareDiscoveryAftermath()
  const stage = prepareChurchVigil()
  const outsideRain = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(1500 * 6), 3))
  const lines = new THREE.LineSegments(outsideRain, new THREE.LineBasicMaterial({
    transparent: true, color: 0xadc2ca, opacity: .28, depthWrite: false,
  }))
  lines.frustumCulled = false
  lines.position.z = 20
  stage.scene.add(lines)
  const vertices = outsideRain.getAttribute('position') as THREE.BufferAttribute
  return {
    camera(camera: THREE.PerspectiveCamera, time: number) {
      const t = time - 770
      return t < forestCut ? forest.camera(camera, t) : vigilCamera(camera, stage, t)
    },
    scene: (time: number) => time - 770 < forestCut ? forest.scene : stage.scene,
    feed(renderer: THREE.WebGLRenderer, time: number) {
      const t = time - 770
      renderer.toneMappingExposure = t < forestCut ? .51 : lerp(.55, .79, smoothstep(t, forestCut, 16.1))
    },
    play(time: number, voice: Voice) {
      const t = time - 770
      if (t < forestCut) forest.play(t, voice)
      else playNave(stage, t, voice)
      if (t >= forestCut && t < interiorCut) rainAt({ lines, vertices }, t + 62.4)
      else lines.visible = false
    },
  }
}
