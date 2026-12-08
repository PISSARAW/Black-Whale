import * as THREE from 'three'
import { settleOn } from '../../succession-opening/onirique/contact'
import { addHumanHandRig, humanHandRig } from '../../../src/lib/tour/humanHandRig'
import { buildMourningFlowers } from './cast/ensembleSupporting'
import { buildCemetery } from './cemetery'
import { buildSearchForest } from './searchForest'
import { accent, pacePaku } from './openingInvitationMotion'
import { express, reach, stillFeet } from './openingScreeningDay'
import { box } from './openingSet'
import { makeTroupe } from './openingTroupeBeginnings'
import { portrait } from './openingTroupeBeginningsCamera'

type Voice = readonly (number | undefined)[]
type Route = Parameters<typeof pacePaku>[2]['route']
const { smoothstep, lerp } = THREE.MathUtils
const grave = new THREE.Vector3(2.56, .05, -.13)
const uvoRoute: Route = {
  keys: [[4.05, -.19, .62, -.08, -1.08], [5.26, -.32, -1.09, -.07, -1.29], [6.56, -.37, -2.13, 0, 0]],
  contacts: [4.08, 4.49, 4.88, 5.29, 5.69, 6.10, 6.50], rush: [90, 91, 92, 93], heading: [Math.PI, Math.PI],
}
const kuroroRoute: Route = {
  keys: [[4.14, .58, 1.71, -.15, -.64], [5.43, .47, .55, -.10, -1], [6.85, .45, -.31, 0, 0]],
  contacts: [4.21, 4.63, 5.05, 5.44, 5.84, 6.25, 6.66], rush: [90, 91, 92, 93], heading: [Math.PI, Math.PI],
}
const sharlRoute: Route = {
  keys: [[43.03, .15, 2.92, -.17, -1.83], [44.18, -.10, 1.05, -.15, -1.37], [45.27, -.54, -.08, 0, 0]],
  contacts: [43.04, 43.40, 43.79, 44.16, 44.55, 44.91, 45.23], rush: [43.04, 43.48, 44.83, 45.24], heading: [Math.PI, -2.82],
}

function evidenceEnvelope() {
  const prop = new THREE.Group()
  const clear = new THREE.MeshStandardMaterial({ color: 0x9ca49a, roughness: .37, transparent: true,
    opacity: .29, side: THREE.DoubleSide, depthWrite: false })
  prop.add(new THREE.Mesh(new THREE.BoxGeometry(.111, .155, .012), clear))
  for (const [x, y, angle] of [[-.028, -.028, -.36], [.025, -.016, .21]]) {
    const end = new THREE.Group()
    end.add(box([.011, .063, .011], [0, -.006, .004], 0xc3b7a0),
      box([.012, .023, .012], [0, -.035, .004], 0x8e613b),
      box([.012, .010, .013], [0, .026, .004], 0x564f49))
    end.scale.setScalar(.80)
    end.position.set(x, y + .012, -.004)
    end.rotation.z = angle
    prop.add(end)
  }
  prop.add(box([.12, .012, .015], [0, .072, .001], 0x8d938b),
    box([.111, .003, .010], [0, -.076, 0], 0x8d938b),
    box([.002, .149, .009], [-.055, -.001, 0], 0x8d938b),
    box([.002, .149, .009], [.055, -.001, 0], 0x8d938b))
  return prop
}

function prepareGraveScene() {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x69716d)
  scene.fog = new THREE.FogExp2(0x687570, .074)
  const cemetery = buildCemetery()
  const ground = cemetery.getObjectByName('cemetery-ground-and-footpath')!
  const probe = new THREE.Raycaster(new THREE.Vector3(), new THREE.Vector3(0, -1, 0))
  const groundAt = (x: number, z: number) => {
    probe.ray.origin.set(x, 1, z)
    return probe.intersectObject(ground, false)[0]?.point.y ?? 0
  }
  const graves = cemetery.getObjectByName('cemetery-aligned-graves')!
  const woods = new THREE.Group()
  const distant = buildSearchForest().getObjectByName('search-forest-tall-deciduous-stands')!
  const reverse = distant.clone()
  distant.position.z = -11.4
  reverse.position.z = 11.6
  reverse.rotation.y = Math.PI
  woods.add(distant, reverse)
  scene.add(woods)
  const tree = cemetery.getObjectByName('cemetery-old-tree')!
  tree.position.set(3.77, .023, -.90)
  tree.scale.setScalar(1.13)
  scene.add(cemetery, new THREE.HemisphereLight(0xb9c9cc, 0x5c544d, 1.40))
  const key = new THREE.DirectionalLight(0xf4ddc3, 1.55)
  key.position.set(-5.41, 5.36, -4.21)
  key.castShadow = true
  key.shadow.mapSize.set(1024, 1024)
  Object.assign(key.shadow.camera, { left: -7, right: 7, top: 8, bottom: -7, far: 26 })
  key.shadow.normalBias = .045
  tree.traverse((part) => { if (part instanceof THREE.Mesh) part.castShadow = true })
  const edge = new THREE.DirectionalLight(0x9fb7bd, .55)
  edge.position.set(5.4, 3.8, 2.4)
  const mound = new THREE.Mesh(new THREE.SphereGeometry(1, 25, 12),
    new THREE.MeshStandardMaterial({ color: 0x555044, roughness: 1.0 }))
  mound.position.set(grave.x, .048, .43)
  mound.scale.set(.51, .104, .90)
  scene.add(mound, key, edge)
  const flowers = [[.13, .31], [-.10, .45], [.22, .58]].map(([dx, dz], index) => {
    const bunch = buildMourningFlowers()
    bunch.rotation.set(1.36, .35 * index, -.23 * index)
    bunch.position.set(grave.x + dx, .176, grave.z + dz)
    bunch.scale.setScalar(1.12)
    scene.add(bunch)
    return bunch
  })
  const troupe = makeTroupe(scene)
  troupe.salassa.cast.model.root.visible = false
  const fist = addHumanHandRig({ THREE, root: troupe.kuroro.cast.model.root, profile: troupe.kuroro.cast.profile, side: 'left' })
  addHumanHandRig({ THREE, root: troupe.kuroro.cast.model.root, profile: troupe.kuroro.cast.profile, side: 'right' })
  const evidence = evidenceEnvelope()
  scene.add(evidence)
  return { scene, troupe, fist, evidence, tree, woods, graves, mound, flowers, groundAt }
}
type GraveScene = ReturnType<typeof prepareGraveScene>

function graveWitnesses({ troupe, groundAt }: GraveScene, t: number) {
  const marks = {
    paku: [3.32, .47], sheera: [3.21, -.44], machi: [3.86, .32], phinks: [1.50, 1.99],
    feitan: [1.89, 2.35], franklin: [2.91, 2.15], nobunaga: [3.40, 2.18],
  } as const
  for (const [i, id] of (Object.keys(marks) as Array<keyof typeof marks>).entries()) {
    const actor = troupe[id]
    const { cast } = actor
    const { model, rig } = cast
    const [x, z] = marks[id]
    model.root.visible = t < 2.67 || t >= 47.15
    const arrive = smoothstep(t - i * .081, 46.96, 49.97)
    if (t >= 47.15) {
      model.root.position.set(-1.41 + .38 * (i % 6), 0, 4.3 + .44 * i - .89 * arrive)
      model.root.rotation.y = Math.PI
    } else {
      model.root.position.set(x, 0, z)
      model.root.rotation.y = Math.atan2(grave.x - x, grave.z - z)
    }
    model.animate(t + 820 + i * .16, 'idle', {
      motion() {
        rig.head.rotation.x += t < 4.05 ? .38 + .06 * Math.sin(i * 2.1) : .064
        rig.figure.rotation.x += t < 4.05 ? .10 + .043 * Math.sin(i) : .032
      },
    })
    if (t < 2.67) {
      settleOn(model.root, model.joints.feet, groundAt(x, z) + .006)
      stillFeet(cast, model.root.rotation.y, groundAt)
    } else {
      settleOn(model.root, model.joints.feet)
      stillFeet(cast, model.root.rotation.y)
    }
    express(actor, t, { eye: .83, brow: -.45, gazeY: -.41, frown: .39, tears: id === 'paku' ? .61 : .24 })
  }
}

function receivePromise({ troupe, fist, evidence }: GraveScene, t: number, voice: Voice) {
  const { kuroro, uvo, sharl } = troupe
  const focus = smoothstep(t, 6.10, 9.05)
  const resolve = accent(t, [7.73, 9.01, 11.42, 12.66])
  const refusal = accent(t, [11.84, 12.49, 14.93, 15.91])
  const question = accent(t, [18.75, 19.40, 21.32, 22.05])
  const listen = smoothstep(t, 28.1, 34.18)
  const exhibit = accent(t, [30.74, 31.52, 34.23, 35.05])
  const joins = smoothstep(t, 43.08, 44.93)
  const mourn = 1 - smoothstep(t, 4.07, 6.1)

  for (const [index, actor] of [kuroro, uvo, sharl].entries()) {
    const { cast } = actor
    const { rig, model } = cast
    model.root.visible = t >= 4.05 && (index !== 2 || t >= 43.03)
    const route = [kuroroRoute, uvoRoute, sharlRoute][index]
    if (t >= route.keys[0][0]) {
      pacePaku(cast, t, { route, glance: 0, relaxedWalk: index !== 2 })
    } else {
      model.root.position.set(index === 0 ? 1.39 : .63, 0, index === 0 ? .43 : 1.24)
      model.root.rotation.y = index === 0 ? 1.46 : 1.92
      model.animate(t + 820, 'idle')
      settleOn(model.root, model.joints.feet)
      stillFeet(cast, model.root.rotation.y)
    }
    if (index < 2) {
      const turn = index ? focus : smoothstep(t, 6.04, 7.1)
      const yaw = index ? 1.13 : -2.7
      if (turn > 0) {
        model.root.rotation.y = lerp(Math.PI, yaw + (index ? -.51 * joins : .44 * joins), turn)
        stillFeet(cast, model.root.rotation.y)
      }
    }
    if (index === 0) {
      rig.head.rotation.x += .30 * mourn - .09 * resolve + .14 * exhibit
      rig.head.rotation.y -= .16 * exhibit + .38 * joins
      rig.torso.rotation.x += .06 * resolve - .08 * listen
      rig.arms[0].rotation.x -= .055 * resolve
    } else if (index === 1) {
      rig.head.rotation.x += .18 * mourn - .21 * refusal + .04 * question + .16 * listen
      rig.head.rotation.z += .11 * question
      rig.figure.rotation.x += .22 * refusal + .083 * question - .12 * listen
      rig.arms[1].rotation.x -= .92 * refusal + .38 * question
      rig.arms[1].rotation.z += .27 * refusal
      model.joints.elbows[1].rotation.x -= .72 * refusal + .45 * question
    } else {
      rig.head.rotation.y -= .33 * joins
      rig.arms[0].rotation.x -= .64 * accent(t, [47.12, 47.68, 49.32, 50])
      model.joints.elbows[0].rotation.x -= .59 * joins
    }
    express(actor, t, {
      jaw: voice[[2, 3, 1][index]] ?? 0,
      eye: index === 1 ? .88 + .21 * refusal + .24 * listen : .96 - .19 * mourn,
      brow: index === 1 ? -.29 + .61 * refusal - .47 * listen : -.40 - .18 * resolve,
      gazeY: -.36 * mourn - .32 * exhibit, smile: index === 2 ? .39 * joins : 0,
      frown: index === 1 ? .38 + .44 * refusal : .23, mouthPress: .37 * mourn + .21 * resolve,
      tears: index ? .13 * mourn : .57 * mourn,
    })
  }
  fist.pose('fist', .93 * resolve)
  evidence.visible = exhibit > .035
  if (evidence.visible) {
    const { cast } = kuroro
    const { rig, model } = cast
    const hold = rig.torso.localToWorld(new THREE.Vector3(.15, -.17, .35))
    reach(cast, { side: 1, point: hold, weight: exhibit * .99 })
    const hand = model.joints.hands[1]
    humanHandRig(hand)?.pose('fist', .86)
    const pinch = hand.localToWorld(new THREE.Vector3(.016, -.048, .014))
    evidence.rotation.set(.09, model.root.rotation.y, .08)
    const topCorner = new THREE.Vector3(.039, .077, 0).applyEuler(evidence.rotation)
    evidence.position.copy(pinch).sub(topCorner)
  }
}

function prepareNetworkImages() {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x202c32)
  scene.fog = new THREE.FogExp2(0x25383d, .11)
  const key = new THREE.DirectionalLight(0xb7d2d7, 1.34)
  key.position.set(-2.87, 2.8, 8)
  scene.add(key, new THREE.HemisphereLight(0xa6c0c5, 0x3e3134, 1.04))
  const pages = Array.from({ length: 68 }, (_, index) => {
    const page = new THREE.Group()
    const fill = [0x9ba5a0, 0xa2a28f, 0x6f858e, 0xb9b0a1, 0x8b9b9f][index % 5]
    page.add(box([.41, .56, .014], [0, 0, 0], fill),
      box([.27, .244, .006], [0, .079, .010], [0x4e6970, 0x6a6569, 0x667984][index % 3]))
    const image = new THREE.Mesh(new THREE.CircleGeometry(.058, 14), new THREE.MeshBasicMaterial({ color: 0xc1bfb5 }))
    image.position.set(-.05 + .039 * Math.sin(index), .13, .015)
    page.add(image, box([.14, .095, .005], [image.position.x, .042, .018], 0x97aaa7))
    for (let row = 0; row < 3; row++)
      page.add(box([.27 - .06 * ((index + row) % 3), .010, .006], [0, -.088 - row * .042, .012], 0x596a70))
    scene.add(page)
    return page
  })
  return { scene, pages }
}

function playNetwork({ pages }: ReturnType<typeof prepareNetworkImages>, t: number) {
  const later = t >= 38.56
  pages.forEach((page, index) => {
    const lane = index % 12
    const row = Math.floor(index / 12)
    const z = -row * 2.12 + .51 * Math.sin(index * 2.34)
    const gathering = smoothstep(t, 38.56, 41.92)
    page.position.set(
      later ? (lane - 5.5) * (1.21 - .46 * gathering) + .32 * Math.cos(index * 2.3) :
        (lane - 5.5) * .79 + .29 * Math.sin(index * 4.3 + t),
      later ? -.90 + row * .39 + .25 * Math.sin(index + t * 1.1) :
        -.92 + row * .46 + .76 * Math.sin(index * 1.9 + t * .6),
      z + (later ? (t - 38.56) * 2.23 - 3.16 : (t - 23.8) * .86),
    )
    page.rotation.set(.22 * Math.sin(index * .79), .30 * Math.cos(t * .87 + index), .33 * Math.sin(index * 1.93))
  })
}

function graveCamera(camera: THREE.PerspectiveCamera, stage: GraveScene, t: number) {
  const { troupe, evidence, flowers } = stage
  if (t < 2.67) {
    const drift = smoothstep(t, 0, 2.67)
    camera.position.set(2.26 + .20 * drift, 3.58 - .25 * drift, 5.97)
    camera.lookAt(2.48, .47, .47)
    return 42
  }
  if (t < 4.05) {
    camera.position.set(1.98, .36, 1.49)
    camera.lookAt(flowers[1].position)
    return 44
  }
  if (t < 7.73) {
    const glide = smoothstep(t, 4.05, 7.73)
    camera.position.set(.03, 1.22, -4.11 - .61 * glide)
    camera.lookAt(.13, 1.09, -1.03)
    return 39
  }
  if (t < 9.36) return portrait(camera, troupe.kuroro, { x: -.09, z: -1.04, height: .09, lens: 46 })
  if (t < 12.06) {
    const fist = troupe.kuroro.cast.model.joints.hands[0].getWorldPosition(new THREE.Vector3())
    camera.position.copy(fist).add(new THREE.Vector3(.24, .10, -.45))
    camera.lookAt(fist.x, fist.y + .01, fist.z)
    return 48
  }
  if (t < 18.93) {
    const track = smoothstep(t, 12.06, 18.93)
    camera.position.set(3.72 + .26 * track, 1.33, -1.28)
    camera.lookAt(.08, 1.14, -.95)
    return 35
  }
  if (t < 21.63 || (t >= 25.99 && t < 27.36))
    return portrait(camera, troupe.uvo, { x: 1.39, z: .40, height: .10, lens: 47 })
  if (t < 23.80)
    return portrait(camera, troupe.kuroro, { x: -.72, z: -.94, height: .13, lens: 49 })
  if (t < 31.23) {
    camera.position.set(1.62, 1.57, -3.76)
    camera.lookAt(.26, .97, -1.22)
    return 34
  }
  if (t < 34.99) {
    const inspect = smoothstep(t, 31.52, 32.24)
    camera.position.copy(evidence.position).add(new THREE.Vector3(-.72 + .26 * inspect, .52 - .25 * inspect, -1.11 + .32 * inspect))
    camera.lookAt(evidence.position.x + .025, evidence.position.y + .16 * (1 - inspect), evidence.position.z)
    return 51
  }
  if (t < 36.12) return portrait(camera, troupe.uvo, { x: 1.16, z: .40, height: .11, lens: 55 })
  if (t < 38.56) return portrait(camera, troupe.kuroro, { x: -.83, z: -.86, height: .14, lens: 51 })
  if (t < 44.29) return portrait(camera, troupe.uvo, { x: 1.33, z: .59, height: .08, lens: 44 })
  if (t < 47.30) {
    camera.position.set(3.14, 1.42, -1.31)
    camera.lookAt(-.23, 1.11, -1.04)
    return 35
  }
  if (t >= 49.46) {
    camera.position.set(2.82, 1.22, -1.93)
    camera.lookAt(.14, 1.16, -1.20)
    return 32
  }
  return portrait(camera, troupe.sharl, { x: -.10, z: -1.51, height: .16, lens: 42 })
}

export function prepareThreeYears() {
  const stage = prepareGraveScene()
  const network = prepareNetworkImages()
  const montage = (t: number) => (t >= 23.80 && t < 25.99) || (t >= 38.56 && t < 42.24)
  return {
    camera(camera: THREE.PerspectiveCamera, time: number) {
      const t = time - 820
      if (!montage(t)) return graveCamera(camera, stage, t)
      camera.position.set(-.17, .11, 6.86)
      camera.lookAt(.12 - .13 * Math.sin(t * .73), .06, -4.18)
      return 39
    },
    scene: (time: number) => montage(time - 820) ? network.scene : stage.scene,
    feed(renderer: THREE.WebGLRenderer, time: number) {
      const t = time - 820
      renderer.toneMappingExposure = montage(t) ? .65 : .78 + .13 * smoothstep(t, 12.0, 29.5)
    },
    play(time: number, voice: Voice) {
      const t = time - 820
      if (montage(t)) playNetwork(network, t)
      else {
        const path = t >= 4.05
        stage.woods.visible = path
        stage.graves.visible = !path
        stage.tree.visible = !path
        stage.mound.visible = !path
        stage.flowers.forEach((bunch, i) => {
          bunch.rotation.z = -.23 * i + .018 * Math.sin(t * (2.1 + .3 * i))
        })
        graveWitnesses(stage, t)
        receivePromise(stage, t, voice)
      }
    },
  }
}

export function prepareThreeYearsContinuation() {
  const stage = prepareGraveScene()
  const end = 50 - 1 / 24
  stage.graves.visible = stage.tree.visible = stage.mound.visible = false
  graveWitnesses(stage, end)
  receivePromise(stage, end, [])
  return stage
}
