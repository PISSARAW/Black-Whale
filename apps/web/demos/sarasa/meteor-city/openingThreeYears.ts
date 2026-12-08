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
const grave = new THREE.Vector3(2.56, 0.05, -0.13)
const uvoRoute: Route = {
  keys: [
    [4.05, -0.19, 0.62, -0.08, -1.08],
    [5.26, -0.32, -1.09, -0.07, -1.29],
    [6.56, -0.37, -2.13, 0, 0],
  ],
  contacts: [4.08, 4.49, 4.88, 5.29, 5.69, 6.1, 6.5],
  rush: [90, 91, 92, 93],
  heading: [Math.PI, Math.PI],
}
const kuroroRoute: Route = {
  keys: [
    [4.14, 0.58, 1.71, -0.15, -0.64],
    [5.43, 0.47, 0.55, -0.1, -1],
    [6.85, 0.45, -0.31, 0, 0],
  ],
  contacts: [4.21, 4.63, 5.05, 5.44, 5.84, 6.25, 6.66],
  rush: [90, 91, 92, 93],
  heading: [Math.PI, Math.PI],
}
const sharlRoute: Route = {
  keys: [
    [43.03, 0.15, 2.92, -0.17, -1.83],
    [44.18, -0.1, 1.05, -0.15, -1.37],
    [45.27, -0.54, -0.08, 0, 0],
  ],
  contacts: [43.04, 43.4, 43.79, 44.16, 44.55, 44.91, 45.23],
  rush: [43.04, 43.48, 44.83, 45.24],
  heading: [Math.PI, -2.82],
}

function evidenceEnvelope() {
  const prop = new THREE.Group()
  const clear = new THREE.MeshStandardMaterial({
    color: 0x9ca49a,
    roughness: 0.37,
    transparent: true,
    opacity: 0.29,
    side: THREE.DoubleSide,
    depthWrite: false,
  })
  prop.add(new THREE.Mesh(new THREE.BoxGeometry(0.111, 0.155, 0.012), clear))
  for (const [x, y, angle] of [
    [-0.028, -0.028, -0.36],
    [0.025, -0.016, 0.21],
  ]) {
    const end = new THREE.Group()
    end.add(
      box([0.011, 0.063, 0.011], [0, -0.006, 0.004], 0xc3b7a0),
      box([0.012, 0.023, 0.012], [0, -0.035, 0.004], 0x8e613b),
      box([0.012, 0.01, 0.013], [0, 0.026, 0.004], 0x564f49),
    )
    end.scale.setScalar(0.8)
    end.position.set(x, y + 0.012, -0.004)
    end.rotation.z = angle
    prop.add(end)
  }
  prop.add(
    box([0.12, 0.012, 0.015], [0, 0.072, 0.001], 0x8d938b),
    box([0.111, 0.003, 0.01], [0, -0.076, 0], 0x8d938b),
    box([0.002, 0.149, 0.009], [-0.055, -0.001, 0], 0x8d938b),
    box([0.002, 0.149, 0.009], [0.055, -0.001, 0], 0x8d938b),
  )
  return prop
}

function prepareGraveScene() {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x69716d)
  scene.fog = new THREE.FogExp2(0x687570, 0.074)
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
  tree.position.set(3.77, 0.023, -0.9)
  tree.scale.setScalar(1.13)
  scene.add(cemetery, new THREE.HemisphereLight(0xb9c9cc, 0x5c544d, 1.4))
  const key = new THREE.DirectionalLight(0xf4ddc3, 1.55)
  key.position.set(-5.41, 5.36, -4.21)
  key.castShadow = true
  key.shadow.mapSize.set(1024, 1024)
  Object.assign(key.shadow.camera, { left: -7, right: 7, top: 8, bottom: -7, far: 26 })
  key.shadow.normalBias = 0.045
  tree.traverse((part) => {
    if (part instanceof THREE.Mesh) part.castShadow = true
  })
  const edge = new THREE.DirectionalLight(0x9fb7bd, 0.55)
  edge.position.set(5.4, 3.8, 2.4)
  const mound = new THREE.Mesh(
    new THREE.SphereGeometry(1, 25, 12),
    new THREE.MeshStandardMaterial({ color: 0x555044, roughness: 1.0 }),
  )
  mound.position.set(grave.x, 0.048, 0.43)
  mound.scale.set(0.51, 0.104, 0.9)
  scene.add(mound, key, edge)
  const flowers = [
    [0.13, 0.31],
    [-0.1, 0.45],
    [0.22, 0.58],
  ].map(([dx, dz], index) => {
    const bunch = buildMourningFlowers()
    bunch.rotation.set(1.36, 0.35 * index, -0.23 * index)
    bunch.position.set(grave.x + dx, 0.176, grave.z + dz)
    bunch.scale.setScalar(1.12)
    scene.add(bunch)
    return bunch
  })
  const troupe = makeTroupe(scene)
  troupe.salassa.cast.model.root.visible = false
  const fist = addHumanHandRig({
    THREE,
    root: troupe.kuroro.cast.model.root,
    profile: troupe.kuroro.cast.profile,
    side: 'left',
  })
  addHumanHandRig({
    THREE,
    root: troupe.kuroro.cast.model.root,
    profile: troupe.kuroro.cast.profile,
    side: 'right',
  })
  const evidence = evidenceEnvelope()
  scene.add(evidence)
  return { scene, troupe, fist, evidence, tree, woods, graves, mound, flowers, groundAt }
}
type GraveScene = ReturnType<typeof prepareGraveScene>

function graveWitnesses({ troupe, groundAt }: GraveScene, t: number) {
  const marks = {
    paku: [3.32, 0.47],
    sheera: [3.21, -0.44],
    machi: [3.86, 0.32],
    phinks: [1.5, 1.99],
    feitan: [1.89, 2.35],
    franklin: [2.91, 2.15],
    nobunaga: [3.4, 2.18],
  } as const
  for (const [i, id] of (Object.keys(marks) as Array<keyof typeof marks>).entries()) {
    const actor = troupe[id]
    const { cast } = actor
    const { model, rig } = cast
    const [x, z] = marks[id]
    model.root.visible = t < 2.67 || t >= 47.15
    const arrive = smoothstep(t - i * 0.081, 46.96, 49.97)
    if (t >= 47.15) {
      model.root.position.set(-1.41 + 0.38 * (i % 6), 0, 4.3 + 0.44 * i - 0.89 * arrive)
      model.root.rotation.y = Math.PI
    } else {
      model.root.position.set(x, 0, z)
      model.root.rotation.y = Math.atan2(grave.x - x, grave.z - z)
    }
    model.animate(t + 820 + i * 0.16, 'idle', {
      motion() {
        rig.head.rotation.x += t < 4.05 ? 0.38 + 0.06 * Math.sin(i * 2.1) : 0.064
        rig.figure.rotation.x += t < 4.05 ? 0.1 + 0.043 * Math.sin(i) : 0.032
      },
    })
    if (t < 2.67) {
      settleOn(model.root, model.joints.feet, groundAt(x, z) + 0.006)
      stillFeet(cast, model.root.rotation.y, groundAt)
    } else {
      settleOn(model.root, model.joints.feet)
      stillFeet(cast, model.root.rotation.y)
    }
    express(actor, t, {
      eye: 0.83,
      brow: -0.45,
      gazeY: -0.41,
      frown: 0.39,
      tears: id === 'paku' ? 0.61 : 0.24,
    })
  }
}

function receivePromise({ troupe, fist, evidence }: GraveScene, t: number, voice: Voice) {
  const { kuroro, uvo, sharl } = troupe
  const focus = smoothstep(t, 6.1, 9.05)
  const resolve = accent(t, [7.73, 9.01, 11.42, 12.66])
  const refusal = accent(t, [11.84, 12.49, 14.93, 15.91])
  const question = accent(t, [18.75, 19.4, 21.32, 22.05])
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
      model.root.position.set(index === 0 ? 1.39 : 0.63, 0, index === 0 ? 0.43 : 1.24)
      model.root.rotation.y = index === 0 ? 1.46 : 1.92
      model.animate(t + 820, 'idle')
      settleOn(model.root, model.joints.feet)
      stillFeet(cast, model.root.rotation.y)
    }
    if (index < 2) {
      const turn = index ? focus : smoothstep(t, 6.04, 7.1)
      const yaw = index ? 1.13 : -2.7
      if (turn > 0) {
        model.root.rotation.y = lerp(Math.PI, yaw + (index ? -0.51 * joins : 0.44 * joins), turn)
        stillFeet(cast, model.root.rotation.y)
      }
    }
    if (index === 0) {
      rig.head.rotation.x += 0.3 * mourn - 0.09 * resolve + 0.14 * exhibit
      rig.head.rotation.y -= 0.16 * exhibit + 0.38 * joins
      rig.torso.rotation.x += 0.06 * resolve - 0.08 * listen
      rig.arms[0].rotation.x -= 0.055 * resolve
    } else if (index === 1) {
      rig.head.rotation.x += 0.18 * mourn - 0.21 * refusal + 0.04 * question + 0.16 * listen
      rig.head.rotation.z += 0.11 * question
      rig.figure.rotation.x += 0.22 * refusal + 0.083 * question - 0.12 * listen
      rig.arms[1].rotation.x -= 0.92 * refusal + 0.38 * question
      rig.arms[1].rotation.z += 0.27 * refusal
      model.joints.elbows[1].rotation.x -= 0.72 * refusal + 0.45 * question
    } else {
      rig.head.rotation.y -= 0.33 * joins
      rig.arms[0].rotation.x -= 0.64 * accent(t, [47.12, 47.68, 49.32, 50])
      model.joints.elbows[0].rotation.x -= 0.59 * joins
    }
    express(actor, t, {
      jaw: voice[[2, 3, 1][index]] ?? 0,
      eye: index === 1 ? 0.88 + 0.21 * refusal + 0.24 * listen : 0.96 - 0.19 * mourn,
      brow: index === 1 ? -0.29 + 0.61 * refusal - 0.47 * listen : -0.4 - 0.18 * resolve,
      gazeY: -0.36 * mourn - 0.32 * exhibit,
      smile: index === 2 ? 0.39 * joins : 0,
      frown: index === 1 ? 0.38 + 0.44 * refusal : 0.23,
      mouthPress: 0.37 * mourn + 0.21 * resolve,
      tears: index ? 0.13 * mourn : 0.57 * mourn,
    })
  }
  fist.pose('fist', 0.93 * resolve)
  evidence.visible = exhibit > 0.035
  if (evidence.visible) {
    const { cast } = kuroro
    const { rig, model } = cast
    const hold = rig.torso.localToWorld(new THREE.Vector3(0.15, -0.17, 0.35))
    reach(cast, { side: 1, point: hold, weight: exhibit * 0.99 })
    const hand = model.joints.hands[1]
    humanHandRig(hand)?.pose('fist', 0.86)
    const pinch = hand.localToWorld(new THREE.Vector3(0.016, -0.048, 0.014))
    evidence.rotation.set(0.09, model.root.rotation.y, 0.08)
    const topCorner = new THREE.Vector3(0.039, 0.077, 0).applyEuler(evidence.rotation)
    evidence.position.copy(pinch).sub(topCorner)
  }
}

function prepareNetworkImages() {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x202c32)
  scene.fog = new THREE.FogExp2(0x25383d, 0.11)
  const key = new THREE.DirectionalLight(0xb7d2d7, 1.34)
  key.position.set(-2.87, 2.8, 8)
  scene.add(key, new THREE.HemisphereLight(0xa6c0c5, 0x3e3134, 1.04))
  const pages = Array.from({ length: 68 }, (_, index) => {
    const page = new THREE.Group()
    const fill = [0x9ba5a0, 0xa2a28f, 0x6f858e, 0xb9b0a1, 0x8b9b9f][index % 5]
    page.add(
      box([0.41, 0.56, 0.014], [0, 0, 0], fill),
      box([0.27, 0.244, 0.006], [0, 0.079, 0.01], [0x4e6970, 0x6a6569, 0x667984][index % 3]),
    )
    const image = new THREE.Mesh(
      new THREE.CircleGeometry(0.058, 14),
      new THREE.MeshBasicMaterial({ color: 0xc1bfb5 }),
    )
    image.position.set(-0.05 + 0.039 * Math.sin(index), 0.13, 0.015)
    page.add(image, box([0.14, 0.095, 0.005], [image.position.x, 0.042, 0.018], 0x97aaa7))
    for (let row = 0; row < 3; row++)
      page.add(
        box(
          [0.27 - 0.06 * ((index + row) % 3), 0.01, 0.006],
          [0, -0.088 - row * 0.042, 0.012],
          0x596a70,
        ),
      )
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
    const z = -row * 2.12 + 0.51 * Math.sin(index * 2.34)
    const gathering = smoothstep(t, 38.56, 41.92)
    page.position.set(
      later
        ? (lane - 5.5) * (1.21 - 0.46 * gathering) + 0.32 * Math.cos(index * 2.3)
        : (lane - 5.5) * 0.79 + 0.29 * Math.sin(index * 4.3 + t),
      later
        ? -0.9 + row * 0.39 + 0.25 * Math.sin(index + t * 1.1)
        : -0.92 + row * 0.46 + 0.76 * Math.sin(index * 1.9 + t * 0.6),
      z + (later ? (t - 38.56) * 2.23 - 3.16 : (t - 23.8) * 0.86),
    )
    page.rotation.set(
      0.22 * Math.sin(index * 0.79),
      0.3 * Math.cos(t * 0.87 + index),
      0.33 * Math.sin(index * 1.93),
    )
  })
}

function graveCamera(camera: THREE.PerspectiveCamera, stage: GraveScene, t: number) {
  const { troupe, evidence, flowers } = stage
  if (t < 2.67) {
    const drift = smoothstep(t, 0, 2.67)
    camera.position.set(2.26 + 0.2 * drift, 3.58 - 0.25 * drift, 5.97)
    camera.lookAt(2.48, 0.47, 0.47)
    return 42
  }
  if (t < 4.05) {
    camera.position.set(1.98, 0.36, 1.49)
    camera.lookAt(flowers[1].position)
    return 44
  }
  if (t < 7.73) {
    const glide = smoothstep(t, 4.05, 7.73)
    camera.position.set(0.03, 1.22, -4.11 - 0.61 * glide)
    camera.lookAt(0.13, 1.09, -1.03)
    return 39
  }
  if (t < 9.36)
    return portrait(camera, troupe.kuroro, { x: -0.09, z: -1.04, height: 0.09, lens: 46 })
  if (t < 12.06) {
    const fist = troupe.kuroro.cast.model.joints.hands[0].getWorldPosition(new THREE.Vector3())
    camera.position.copy(fist).add(new THREE.Vector3(0.24, 0.1, -0.45))
    camera.lookAt(fist.x, fist.y + 0.01, fist.z)
    return 48
  }
  if (t < 18.93) {
    const track = smoothstep(t, 12.06, 18.93)
    camera.position.set(3.72 + 0.26 * track, 1.33, -1.28)
    camera.lookAt(0.08, 1.14, -0.95)
    return 35
  }
  if (t < 21.63 || (t >= 25.99 && t < 27.36))
    return portrait(camera, troupe.uvo, { x: 1.39, z: 0.4, height: 0.1, lens: 47 })
  if (t < 23.8)
    return portrait(camera, troupe.kuroro, { x: -0.72, z: -0.94, height: 0.13, lens: 49 })
  if (t < 31.23) {
    camera.position.set(1.62, 1.57, -3.76)
    camera.lookAt(0.26, 0.97, -1.22)
    return 34
  }
  if (t < 34.99) {
    const inspect = smoothstep(t, 31.52, 32.24)
    camera.position
      .copy(evidence.position)
      .add(new THREE.Vector3(-0.72 + 0.26 * inspect, 0.52 - 0.25 * inspect, -1.11 + 0.32 * inspect))
    camera.lookAt(
      evidence.position.x + 0.025,
      evidence.position.y + 0.16 * (1 - inspect),
      evidence.position.z,
    )
    return 51
  }
  if (t < 36.12) return portrait(camera, troupe.uvo, { x: 1.16, z: 0.4, height: 0.11, lens: 55 })
  if (t < 38.56)
    return portrait(camera, troupe.kuroro, { x: -0.83, z: -0.86, height: 0.14, lens: 51 })
  if (t < 44.29) return portrait(camera, troupe.uvo, { x: 1.33, z: 0.59, height: 0.08, lens: 44 })
  if (t < 47.3) {
    camera.position.set(3.14, 1.42, -1.31)
    camera.lookAt(-0.23, 1.11, -1.04)
    return 35
  }
  if (t >= 49.46) {
    camera.position.set(2.82, 1.22, -1.93)
    camera.lookAt(0.14, 1.16, -1.2)
    return 32
  }
  return portrait(camera, troupe.sharl, { x: -0.1, z: -1.51, height: 0.16, lens: 42 })
}

export function prepareThreeYears() {
  const stage = prepareGraveScene()
  const network = prepareNetworkImages()
  const montage = (t: number) => (t >= 23.8 && t < 25.99) || (t >= 38.56 && t < 42.24)
  return {
    camera(camera: THREE.PerspectiveCamera, time: number) {
      const t = time - 820
      if (!montage(t)) return graveCamera(camera, stage, t)
      camera.position.set(-0.17, 0.11, 6.86)
      camera.lookAt(0.12 - 0.13 * Math.sin(t * 0.73), 0.06, -4.18)
      return 39
    },
    scene: (time: number) => (montage(time - 820) ? network.scene : stage.scene),
    feed(renderer: THREE.WebGLRenderer, time: number) {
      const t = time - 820
      renderer.toneMappingExposure = montage(t) ? 0.65 : 0.78 + 0.13 * smoothstep(t, 12.0, 29.5)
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
          bunch.rotation.z = -0.23 * i + 0.018 * Math.sin(t * (2.1 + 0.3 * i))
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
