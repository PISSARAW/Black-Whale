import * as THREE from 'three'
import { settleOn } from '../../succession-opening/onirique/contact'
import { addHumanHandRig } from '../../../src/lib/tour/humanHandRig'
import { buildFounder, buildSupporting } from './cast/castModel'
import { foundersKuroro } from './cast/foundersKuroro'
import { foundersMachi } from './cast/foundersMachi'
import { foundersUvo } from './cast/foundersUvo'
import { namedSupporting } from './cast/namedSupporting'
import { accent, pacePaku } from './openingInvitationMotion'
import { addInvitationActor } from './openingInvitationStreet'
import { prepareFoundingClearing } from './openingLeadership'
import { express, stillFeet } from './openingScreeningDay'
import { box, makeDumpSet } from './openingSet'

type Voice = readonly (number | undefined)[]
type Route = Parameters<typeof pacePaku>[2]['route']
const { smoothstep } = THREE.MathUtils
const counsel = 13.42
const later = 43.45

const oldMarks = [
  ['chrollo-lucilfer', 0, 1.06, 0],
  ['pakunoda', -2.13, -.99, .33],
  ['shalnark', -1.02, -2.03, .17],
  ['feitan-portor', -1.6, -.15, 0],
  ['franklin-bordeau', .40, -2.39, .21],
  ['uvogin', 1.37, -.67, .10],
  ['nobunaga-hazama', 2.45, -1.89, .35],
] as const

function prepareSalvageGathering() {
  const { scene } = makeDumpSet()
  scene.fog = new THREE.FogExp2(0x898891, .066)
  scene.traverse((part) => {
    if (part instanceof THREE.HemisphereLight) {
      part.color.setHex(0xd0d5e0)
      part.groundColor.setHex(0x51474c)
    }
    if (part instanceof THREE.DirectionalLight) part.color.setHex(0xd1d3e2)
    if (part instanceof THREE.Mesh && part.material instanceof THREE.ShaderMaterial &&
        part.material.uniforms.horizon && part.material.uniforms.zenith) {
      part.material.uniforms.horizon.value.setHex(0xb9b5b3)
      part.material.uniforms.zenith.value.setHex(0x8b96a3)
    }
  })
  const designs = [...foundersKuroro, ...foundersUvo, ...foundersMachi]
  const older = oldMarks.map(([id, x, z, height]) => {
    const actor = addInvitationActor(scene, buildFounder(designs.find((design) => design.id === id)!, 'older'))
    const root = actor.cast.model.root
    root.position.set(x, 0, z)
    root.rotation.y = Math.atan2(-x, 1.06 - z)
    if (height) {
      const beam = box([1.13, height, .82], [x, height / 2, z], 0x7d7164)
      beam.rotation.y = .3 + .24 * x
      beam.receiveShadow = beam.castShadow = true
      scene.add(beam)
    }
    return { actor, height }
  })
  older[0].actor.cast.model.root.rotation.y = Math.PI
  return { scene, older }
}

function timeCaption(scene: THREE.Scene) {
  const canvas = document.createElement('canvas')
  canvas.width = 768
  canvas.height = 112
  const ink = canvas.getContext('2d')!
  ink.font = '44px Georgia'
  ink.textAlign = 'center'
  ink.textBaseline = 'middle'
  ink.fillStyle = '#f9f2df'
  ink.shadowColor = '#352a23'
  ink.shadowBlur = 7
  ink.fillText('Three years later', 384, 60)
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  const material = new THREE.SpriteMaterial({ map, depthTest: false, depthWrite: false, toneMapped: false })
  const sprite = new THREE.Sprite(material)
  sprite.scale.set(2.40, .35, 1)
  sprite.renderOrder = 20
  scene.add(sprite)
  return sprite
}

const renkonRoute: Route = {
  keys: [[15.0, -1.01, -.59, .02, -1.02], [19.25, -.91, -3.76, 0, 0]],
  contacts: [15.01, 15.58, 16.12, 16.67, 17.22, 17.77, 18.33, 18.86, 19.25],
  heading: [Math.PI, -2.45], rush: [90, 91, 92, 93],
}
const pakuRoute: Route = {
  keys: [[15.23, .36, -.31, -.07, -.93], [19.61, .22, -3.47, 0, 0]],
  contacts: [15.24, 15.77, 16.28, 16.78, 17.30, 17.83, 18.35, 18.88, 19.42],
  heading: [Math.PI, -2.66], rush: [90, 91, 92, 93],
}

function frameForest(camera: THREE.PerspectiveCamera, t: number) {
  if (t < 7.3) {
    const drift = smoothstep(t, 0, 7.3)
    camera.position.set(3.59 - .35 * drift, 2.67 - .22 * drift, -7.81 + .47 * drift)
    camera.lookAt(.17, 1.35, 1.02)
    return 38
  }
  if (t < counsel) {
    const drift = smoothstep(t, 7.3, counsel)
    camera.position.set(2.01 - .16 * drift, 1.30 + .16 * drift, -2.54 - .29 * drift)
    camera.lookAt(.48, 1.19, .45)
    return 38
  }
  if (t < 22.65) {
    const drift = smoothstep(t, counsel, 22.65)
    camera.position.set(2.54 - .62 * drift, 1.52, 4.93 - 2.58 * drift)
    camera.lookAt(-.24, .93, -1.27 - 2.35 * drift)
    return 36
  }
  if (t < 30.72) {
    const drift = smoothstep(t, 22.65, 30.72)
    camera.position.set(-.37 + .31 * drift, 1.55, -7.88 + .53 * drift)
    camera.lookAt(-.31, 1.09, -3.43)
    return 34
  }
  const drift = smoothstep(t, 30.72, later)
  camera.position.set(2.12 + .51 * drift, 1.36 + .10 * drift, -5.50 - .37 * drift)
  camera.lookAt(-.38, 1.11, -3.42)
  return 36
}

export function prepareFounding() {
  const forest = prepareFoundingClearing()
  const dump = prepareSalvageGathering()
  const title = timeCaption(dump.scene)
  const { kuroro, paku, uvo, machi, sharl, feitan, franklin, phinks, nobunaga } = forest.troupe
  const renkon = addInvitationActor(forest.scene,
    buildSupporting(namedSupporting.find(({ id }) => id === 'renko')!))
  const voters = [uvo, paku, franklin, machi, phinks, sharl, feitan, nobunaga].map(({ cast }) => ({
    cast, hand: addHumanHandRig({ THREE, profile: cast.profile, root: cast.model.root, side: 'right' }),
  }))

  function play(time: number, voice: Voice) {
    const t = time - 970
    if (t >= later) {
      for (const [i, { actor, height }] of dump.older.entries()) {
        const { cast } = actor
        const weight = Math.sin((t - later) * (0.72 + i * .06) + i * 1.37)
        cast.model.animate(time + i * .38, 'idle', {
          motion(rig) {
            rig.figure.rotation.z += i ? .018 * weight : .008 * weight
            rig.torso.rotation.z -= i ? .011 * weight : .004 * weight
            rig.head.rotation.x += (i ? .07 : .12) - .07 * smoothstep(t, 45.4, 48.3)
            rig.head.rotation.y += i ? .07 * Math.sin(i * 1.7) : -.08
          },
        })
        settleOn(cast.model.root, cast.model.joints.feet, height + .006)
        stillFeet(cast, cast.model.root.rotation.y, height)
        express(actor, time, {
          jaw: i ? 0 : voice[2] ?? 0, eye: .89, brow: -.29, gazeY: -.19, mouthPress: .28,
        })
      }
      return
    }

    forest.hold()
    renkon.cast.model.root.visible = t >= counsel
    if (t < counsel) {
      for (const [i, { cast, hand }] of voters.entries()) {
        const rise = accent(t, [i * .53, 2.33 + i * .52, 8.22 + i * .16, 11.76 + i * .21])
        cast.rig.arms[1].rotation.x -= 2.18 * rise
        cast.rig.arms[1].rotation.z += .14 * rise
        cast.model.joints.elbows[1].rotation.x -= .49 * rise
        hand.pose('point', rise)
      }
      const breath = accent(t, [7.4, 8.65, 10.77, 12.62])
      kuroro.cast.rig.torso.rotation.x += .093 * breath
      kuroro.cast.rig.head.rotation.x += .23 * breath
      express(kuroro, time, { eye: .89, brow: -.48, gazeY: -.29 - .25 * breath, frown: .43, tears: .41 })
      return
    }

    for (const actor of [kuroro, uvo, machi, sharl, feitan, franklin, phinks, nobunaga])
      actor.cast.model.root.visible = false
    const pledge = smoothstep(t, 30.6, 37.2)
    const release = smoothstep(t, 39.9, 42.8)
    for (const [i, actor] of [renkon, paku].entries()) {
      const { cast } = actor
      const route = i ? pakuRoute : renkonRoute
      pacePaku(cast, t, { route, glance: 0, relaxedWalk: true })
      if (t >= route.keys[1][0]) {
        cast.model.root.rotation.y -= i ? .28 * pledge : 0
        stillFeet(cast, cast.model.root.rotation.y)
      }
      cast.rig.head.rotation.y += i ? .23 * (1 - pledge) - .29 * pledge : -.33
      cast.rig.head.rotation.x += i ? .37 * pledge - .15 * release : .10
      cast.rig.torso.rotation.x += i ? .11 * pledge : .026
      cast.rig.arms[0].rotation.x -= i ? .34 * pledge * (1 - release) : 0
      cast.model.joints.elbows[0].rotation.x -= i ? .38 * pledge * (1 - release) : 0
      express(actor, time, {
        jaw: voice[i ? 6 : 18] ?? 0, eye: .88 - (i ? .17 * pledge : 0),
        brow: -.36 - (i ? .22 * pledge : 0), gazeY: -.19 - (i ? .32 * pledge : 0),
        mouthPress: .28, frown: .32, tears: i ? .35 * pledge : 0,
      })
    }
  }

  return {
    camera(camera: THREE.PerspectiveCamera, time: number) {
      const t = time - 970
      if (t < later) return frameForest(camera, t)
      const drift = smoothstep(t, later, 50)
      camera.position.set(1.66 - 1.16 * drift, 1.67 + 1.85 * drift, 5.62 + 1.72 * drift)
      camera.lookAt(-.14 - .44 * drift, 1.16 - .28 * drift, -.59 + .14 * drift)
      const toward = camera.getWorldDirection(new THREE.Vector3())
      title.position.copy(camera.position).addScaledVector(toward, 4).addScaledVector(
        new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion), -.77,
      )
      title.material.opacity = accent(t, [later, 44.16, 45.8, 47.15])
      return 37
    },
    play,
    scene: (time: number) => time - 970 < later ? forest.scene : dump.scene,
    feed(renderer: THREE.WebGLRenderer, time: number) {
      const t = time - 970
      renderer.toneMappingExposure = t < later ? .87 - .12 * smoothstep(t, 21, 40) : .68
    },
  }
}
