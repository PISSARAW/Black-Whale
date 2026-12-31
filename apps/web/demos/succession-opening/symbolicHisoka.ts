import * as T from 'three'
import { filmActor } from '../fighting-tserriednich-hisoka/actors'
import { makeCombatStamp } from '../hisoka-chrollo-master/puppetPropModels'
import { buildHumanFigure, type HumanLook } from '@black-whale/scene-kit/tour/humanFigure'
import { damagePresentation } from '../hisoka-chrollo-master/chapter357/hisokaDamage'
import { humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import { arenaHair } from './closeupHair'
import { contactPatch } from './onirique/contact'
import { hisokaMakeup } from './trioCloseups'
import { box, cameraTrack, flat, receiveLight, stage } from './stage'

const ease = T.MathUtils.smoothstep
type Hisoka = ReturnType<typeof filmActor>

function hisokaStage(background: number, colour: number, trainingHair = false) {
  const scene = new T.Scene()
  scene.background = new T.Color(background)
  const key = new T.DirectionalLight(colour, 2.55)
  key.position.set(-1.5, 2.0, 2.4)
  const rim = new T.DirectionalLight(0xbf5b97, 1.16)
  rim.position.set(1.8, 0.9, -1.7)
  scene.add(key, rim, new T.HemisphereLight(0xb1a2c6, 0x271c2b, 0.39))
  const model = filmActor('hisoka', scene, { room: 'opening-heavens-arena' })
  model.play(0)
  receiveLight(model.root)
  if (!trainingHair) arenaHair(model.rig.head)
  hisokaMakeup(model.rig.head)
  return { scene, model, key, rim, head: model.rig.head.getWorldPosition(new T.Vector3()) }
}

function hisokaDamage(model: Hisoka) {
  const { elbows, hands, knees, feet } = model.joints
  const paint = damagePresentation({
    ...model,
    joints: { elbows: [...elbows], hands: [...hands], knees: [...knees], feet: [...feet] },
  })
  return (unmasked: number) =>
    paint(
      { sealed: 1, growth: 1 - unmasked, finish: 1 - unmasked },
      { face: 1 - unmasked, neck: 1 - unmasked, hand: 1, foot: 1 },
      false,
    )
}

function spectator(variation: number) {
  const identity = `arena-spectator-352-${variation}`
  const seen: HumanLook = {
    id: identity,
    kind: 'avatar',
    spaceId: 'opening-heavens-arena',
    tierId: 'opening',
    at: [0, 0],
    y: 0,
    size: 0.46,
    colour: [0x807989, 0x997e83, 0xa29397, 0x746579][variation % 4],
    stage: 0,
    hidden: false,
    human: { identity, role: 'witness', pose: 'idle', aura: 'none' },
  }
  const actor = buildHumanFigure({ THREE: T, seen, glow: flat })
  actor.animate(variation * 0.33, 'idle', {
    motion(rig) {
      rig.head.rotation.x += 0.12 + 0.05 * Math.sin(variation * 2.4)
      rig.arms[0].rotation.x -= 0.28 + 0.06 * (variation % 3)
      rig.arms[1].rotation.x -= 0.25 + 0.11 * (variation % 4)
    },
  })
  for (const side of ['left', 'right']) {
    const elbow = actor.root.getObjectByName(`elbow-${side}`)
    if (elbow) elbow.rotation.x -= 0.34
  }
  const head = actor.root.getObjectByName('face-mouth')?.parent
  if (head) {
    const stamp = makeCombatStamp()
    stamp.position.set(0, 0.116, 0.199)
    stamp.scale.setScalar(0.52)
    head.add(stamp)
  }
  receiveLight(actor.root)
  return actor.root
}

function puppets(scene: T.Scene) {
  const rings = [14, 18, 22, 26]
  const templates = Array.from({ length: 12 }, (_, i) => spectator(i))
  const group = new T.Group()
  const guides: T.Mesh[] = []
  const threads = rings.map(() => [] as number[])
  let offset = 0
  rings.forEach((amount, ring) => {
    const radius = 3.17 + ring * 1.17
    const guide = new T.Mesh(new T.RingGeometry(radius - 0.009, radius + 0.009, 96), flat(0x5d3450))
    guide.rotation.x = -Math.PI / 2
    guide.position.y = 0.004
    guides.push(guide)
    for (let i = 0; i < amount; i++) {
      const index = offset + i
      const angle = ((i + 0.5 * (ring % 2)) / amount + 0.035) * Math.PI * 2
      const x = radius * Math.sin(angle)
      const z = radius * Math.cos(angle)
      const height = 0.86 + 0.12 * Math.sin(index * 9.63)
      const figure = templates[index % templates.length].clone(true)
      figure.position.set(x, 0, z)
      figure.rotation.y = angle + Math.PI
      figure.scale.multiplyScalar(height)
      group.add(figure)
      threads[ring].push(x, 1.83 * height, z, x * 0.88, 4.4, z * 0.88)
    }
    offset += amount
  })
  const attachments = threads.map((points) => {
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position', new T.Float32BufferAttribute(points, 3))
    return new T.LineSegments(
      geometry,
      new T.LineBasicMaterial({ color: 0xd192b3, transparent: true, depthWrite: false }),
    )
  })
  group.add(...attachments)
  scene.add(group, ...guides)
  return (time: number) => {
    group.rotation.y = -0.045 * time
    for (const [i, thread] of attachments.entries()) {
      const t = time - (3 - i) * 0.25
      thread.material.opacity = 0.025 + 0.53 * ease(t, 0.06, 0.31) * (1 - ease(t, 0.66, 1.28))
    }
  }
}

export function puppetRings() {
  const { scene, model, head, key } = hisokaStage(0x14101c, 0xe7b6d5, true)
  scene.fog = new T.FogExp2(0x191320, 0.053)
  key.intensity = 2.48
  const crowd = puppets(scene)
  const audience = scene.children.find(
    (part) =>
      part instanceof T.Group && part.children.some((node) => node instanceof T.LineSegments),
  )!
  const threads = audience.children.filter(
    (part): part is T.LineSegments<T.BufferGeometry, T.LineBasicMaterial> =>
      part instanceof T.LineSegments && part.material instanceof T.LineBasicMaterial,
  )
  const rings = scene.children.flatMap((part) => {
    if (!(part instanceof T.Mesh) || !(part.geometry instanceof T.RingGeometry)) return []
    const color = new T.MeshBasicMaterial({ color: 0x6a3459, transparent: true, depthWrite: false })
    part.material = color
    return [color]
  })
  const restingThread = new T.Color(0x73516d)
  const liveThread = new T.Color(0xef9ac4)
  const restingGuide = new T.Color(0x51304a)
  const liveGuide = new T.Color(0xc277a5)
  const waitingStamp = new T.Color(0xb37399)
  const liveStamp = new T.Color(0xf4afc8)
  const stampInk = rings.map(() => new T.MeshBasicMaterial({ color: waitingStamp }))
  const slots = rings.map(() => 0)
  const stamped = audience.children.flatMap((figure) => {
    if (figure instanceof T.LineSegments) return []
    const face = figure.getObjectByName('face-mouth')?.parent
    const stamp = face?.children.find(
      (part) =>
        part instanceof T.Group &&
        part.children.length === 9 &&
        part.children.some(
          (stroke) => stroke instanceof T.Mesh && stroke.geometry instanceof T.TorusGeometry,
        ),
    )
    if (!face || !stamp) return []
    const radius = Math.hypot(figure.position.x, figure.position.z)
    const ring = Math.min(rings.length - 1, Math.max(0, Math.round((radius - 3.17) / 1.17)))
    stamp.position.set(0, 0.09, 0.181)
    stamp.scale.setScalar(0.7)
    stamp.traverse((stroke) => {
      if (stroke instanceof T.Mesh) stroke.material = stampInk[ring]
    })
    return [{ face, stamp, ring, slot: slots[ring]++, pitch: face.rotation.x }]
  })
  scene.add(box([30, 0.05, 30], [0, -0.027, 0], 0x201727))
  const spotlight = new T.Mesh(
    new T.CircleGeometry(1.27, 44),
    new T.MeshStandardMaterial({ color: 0x573448, emissive: 0x4c263f, emissiveIntensity: 0.57 }),
  )
  spotlight.rotation.x = -Math.PI / 2
  spotlight.position.y = 0.004
  scene.add(spotlight)
  const track = cameraTrack(
    [
      [0.14, 1.74, 2.74],
      [0.75, 4.12, 6.26],
      [-0.73, 4.65, 5.38],
      [-0.48, 2.38, 2.86],
      [-0.24, head.y + 0.1, 1.32],
    ],
    [
      [0, 1.26, 0],
      [0, 0.84, 0],
      [0, 0.93, 0],
      [0, 1.21, 0],
      [0.024, head.y - 0.055, 0.08],
    ],
  )
  const strength = rings.map(() => 0)
  const tether = new T.Vector3()
  return stage(scene, { camera: [1, 15, 3], target: [0, 0, 0], lens: 33, track }, (t) => {
    crowd(t)
    for (const [index, light] of rings.entries()) {
      const age = t - (rings.length - 1 - index) * 0.32
      const onset = ease(age, -0.035, 0.16)
      const pull = onset * (1 - ease(age, 0.26, 0.63))
      strength[index] = pull
      light.opacity = 0.16 + 0.75 * pull
      light.color.copy(restingGuide).lerp(liveGuide, pull)
      threads[index].material.opacity = 0.08 + 0.58 * pull + 0.07 * onset
      threads[index].material.color.copy(restingThread).lerp(liveThread, pull)
      stampInk[index].color.copy(waitingStamp).lerp(liveStamp, 0.32 * onset + 0.68 * pull)
    }
    for (const { face, stamp, ring, slot, pitch } of stamped) {
      const pull = strength[ring]
      face.rotation.x = pitch + 0.23 * pull
      stamp.scale.setScalar(0.7 + 0.07 * pull)
      const joint = audience.worldToLocal(face.localToWorld(tether.set(0, 0.145, 0.05)))
      threads[ring].geometry.getAttribute('position').setXYZ(slot * 2, joint.x, joint.y, joint.z)
    }
    for (const thread of threads) thread.geometry.getAttribute('position').needsUpdate = true
    const gather = ease(t, 0.7, 1.29)
    spotlight.material.emissiveIntensity = 0.37 + 0.48 * gather
    key.intensity = 2.48 + 0.19 * gather
    model.play(t, 'idle', (rig) => {
      rig.head.rotation.x += 0.16 * (1 - ease(t, 0.82, 2.9))
      rig.head.rotation.y -= ease(t, 1.9, 3.5) * 0.14
      rig.arms[1].rotation.x -= 0.3 * ease(t, 2.25, 3.7)
    })
    model.face(t, { eye: 0.64, smile: 0.09 + ease(t, 2.0, 3.6) * 0.16, gaze: -0.006 })
  })
}

function peelingHand(model: Hisoka) {
  const hand = model.joints.hands[1]
  const joint = model.joints.elbows[1]
  const fingers = humanHandRig(hand)
  const cursor = new T.Object3D()
  const tip = fingers?.fingers[1].distal
  ;(tip ?? hand).add(cursor)
  cursor.position.set(0, -0.013, 0.013)
  return (target: T.Vector3) => {
    const pole = new T.Vector3(0.72, target.y - 0.32, target.z + 0.04)
    reachHumanLimb({ root: model.rig.arms[1], hinge: joint, end: hand }, target, { pole })
    fingers?.pose('fist', 0.57)
    model.root.updateMatrixWorld(true)
    return cursor.getWorldPosition(new T.Vector3())
  }
}

function membrane(scene: T.Scene) {
  const strips = 30
  const geometry = new T.PlaneGeometry(1, 1, strips, 1)
  const points = geometry.getAttribute('position')
  const film = new T.Mesh(
    geometry,
    new T.MeshStandardMaterial({
      color: 0xd8adab,
      emissive: 0x68434c,
      emissiveIntensity: 0.19,
      metalness: 0.25,
      roughness: 0.68,
      side: T.DoubleSide,
    }),
  )
  film.frustumCulled = false
  scene.add(film)
  const point = new T.Vector3()
  return (attached: T.Vector3, tip: T.Vector3, peel: number) => {
    for (let i = 0; i < points.count; i++) {
      const along = (i % (strips + 1)) / strips
      point.copy(attached).lerp(tip, along)
      point.z += Math.sin(Math.PI * along) * (0.028 + 0.067 * peel)
      const width = Math.sin(Math.PI * along) ** 0.7 * (0.018 + 0.024 * peel)
      const side = i <= strips ? 1 : -1
      points.setXYZ(
        i,
        point.x,
        point.y + side * width,
        point.z + side * width * Math.sin(along * 5 + peel * 3),
      )
    }
    points.needsUpdate = true
    geometry.computeVertexNormals()
    film.visible = peel > 0.014 && peel < 0.997
  }
}

export function texturePeel() {
  const { scene, model, head, key } = hisokaStage(0x14101c, 0xe7b6d5, true)
  const changeDamage = hisokaDamage(model)
  const grip = peelingHand(model)
  const strip = membrane(scene)
  const edge = { value: 0.18 }
  const lesions = model.rig.head.getObjectByName('face-injuries') as T.Mesh<
    T.BufferGeometry,
    T.MeshBasicMaterial
  >
  lesions.material.onBeforeCompile = (shader) => {
    shader.uniforms.peelEdge = edge
    shader.vertexShader =
      'varying float faceX;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n faceX = position.x;',
      )
    shader.fragmentShader =
      'varying float faceX; uniform float peelEdge;\n' +
      shader.fragmentShader.replace(
        '#include <alphatest_fragment>',
        'diffuseColor.a *= smoothstep(peelEdge - .018, peelEdge + .018, faceX);\n#include <alphatest_fragment>',
      )
  }
  const track = cameraTrack(
    [
      [-0.24, head.y + 0.1, 1.32],
      [-0.34, head.y + 0.025, 1.36],
      [-0.02, head.y + 0.03, 1.24],
    ],
    [
      [0.024, head.y - 0.055, 0.08],
      [0.1, head.y - 0.055, 0.07],
      [0.065, head.y - 0.052, 0.09],
    ],
  )
  return stage(
    scene,
    { camera: [-0.24, head.y + 0.1, 1.32], target: [0, head.y, 0], lens: 29, track },
    (t) => {
      const peel = ease(t, 0.0625, 1.56)
      model.play(t, 'idle', (rig) => {
        rig.head.rotation.y = -0.13 - peel * 0.11
        rig.head.rotation.z = 0.055 * peel
      })
      model.face(t, {
        eye: 0.65 - peel * 0.23,
        smile: 0.27 - peel * 0.21,
        mouthPress: 0.17 + peel * 0.19,
      })
      const approach = 0.78 + 0.22 * ease(t, 0, 0.125)
      const release = ease(t, 1.78, 2.24)
      const tip = grip(
        new T.Vector3(
          0.165 + 0.36 * peel + 0.035 * release,
          head.y - 0.25 + 0.18 * approach - 0.24 * release,
          0.32 + 0.12 * peel,
        ),
      )
      const skin = model.rig.head.localToWorld(
        new T.Vector3(0.149 - 0.273 * peel, -0.079 + 0.013 * peel, 0.175),
      )
      strip(skin, tip, peel)
      edge.value = 0.162 - 0.348 * peel
      changeDamage(peel)
      lesions.material.opacity = 0.97
      key.color.setHex(0xe7b6d5).lerp(new T.Color(0xa6b6d1), peel * 0.8)
    },
  )
}

export function hisokaTable() {
  const { scene, model, head, key, rim } = hisokaStage(0x101324, 0xafc3df)
  const changeDamage = hisokaDamage(model)
  const bed = new T.Group()
  bed.position.set(0, 0.88, 0.48)
  bed.rotation.x = -Math.PI / 2
  bed.add(model.root)
  scene.add(bed)
  const y = 0.84
  const z = -0.4
  const table = box([0.85, 0.11, 2.31], [0, y - 0.087, z], 0x3e4655)
  const cloth = box([0.76, 0.068, 2.28], [0, y - 0.01, z], 0x6e717e)
  const pillow = new T.Mesh(
    new T.SphereGeometry(1, 24, 16),
    new T.MeshStandardMaterial({ color: 0x716d7b, roughness: 1 }),
  )
  pillow.position.set(0, y + 0.017, 0.45 - head.y)
  pillow.scale.set(0.22, 0.058, 0.139)
  const backContact = contactPatch(scene, { width: 0.63, depth: 1.99, alpha: 0.61 })
  backContact.position.set(0, y + 0.026, z)
  const headContact = contactPatch(scene, { width: 0.22, depth: 0.19, alpha: 0.52 })
  headContact.position.set(0, y + 0.073, 0.45 - head.y)
  scene.add(table, cloth, pillow, box([12, 0.04, 12], [0, -0.025, 0], 0x181a24))
  for (const x of [-0.33, 0.33]) {
    for (const foot of [-1.22, 0.44]) {
      scene.add(box([0.043, 0.74, 0.045], [x, 0.36, foot], 0x353b47))
    }
  }
  key.position.set(-1.2, 4.0, -0.54)
  rim.position.set(0.63, 1.6, 1.4)
  const headZ = 0.48 - head.y
  const track = cameraTrack(
    [
      [-0.04, 2.23, headZ - 0.09],
      [0.48, 2.6, headZ - 0.36],
      [1.32, 2.22, headZ - 0.15],
      [2.26, 2.33, headZ + 0.47],
    ],
    [
      [0.02, 0.99, headZ + 0.025],
      [0, 0.96, headZ + 0.2],
      [0, 0.91, headZ + 0.37],
      [0, 0.88, headZ + 0.66],
    ],
  )
  return stage(
    scene,
    {
      camera: [-0.04, 2.23, headZ - 0.09],
      target: [0, 0.99, headZ],
      lens: 33,
      track(progress) {
        const view = track(ease(progress, 0.04, 1))
        const roll = ease(progress, 0.2, 1) * 1.05
        return {
          ...view,
          up: new T.Vector3(-0.34 * Math.sin(roll), Math.sin(roll), -Math.cos(roll)),
        }
      },
    },
    (t) => {
      model.play(0, 'idle', (rig) => {
        rig.head.rotation.set(0.015, -0.13, 0.051)
        rig.arms[0].rotation.set(-0.16, 0, -0.14)
        rig.arms[1].rotation.set(-0.1 - 0.024 * Math.sin(t * 3), 0, 0.15)
      })
      model.face(0, { eye: 0.12 + 0.16 * ease(t, 1.82, 2.5), mouthPress: 0.07, jaw: 0.17 })
      changeDamage(1)
      key.intensity = 2.4 + 0.28 * Math.sin(t * 1.5)
    },
  )
}
