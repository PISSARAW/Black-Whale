import * as T from 'three'
import { contactPatch, settleOn } from './onirique/contact'
import { founderWardrobe } from '../../src/lib/scenery/founders/foundingWardrobe'
import { hand } from './onirique/sets'
import { box, cameraTrack, child, interior, receiveLight, stage } from './stage'
import { filmActor } from '../fighting-tserriednich-hisoka/actors'
import type { Point } from '../../src/lib/scenery/princes/shots'
import { bookPage, forest, kurtaTunic, pairoHair, reachChild } from './childhood-kurta'
import { scrapTimber } from './childhood-stage'

export { adolescentChrollo, meteorPerformance } from './childhood-stage'

export const gold = 0xcaa042

const cloth = 0x214f7c

export function kurtaMemory() {
  const scene = new T.Scene()
  forest(scene)
  const sun = new T.DirectionalLight(0xfde5b7, 1.8)
  sun.position.set(-2.1, 2.4, 2.4)
  const edge = new T.DirectionalLight(0xbde2c4, 1.22)
  edge.position.set(0.95, 1.4, -2.2)
  const bounce = new T.DirectionalLight(0xceccd5, 0.63)
  bounce.position.set(1.7, 0.2, 3.3)
  scene.add(sun, edge, bounce, new T.HemisphereLight(0xb8cfc2, 0x675349, 0.61))
  const canopy = new T.SpotLight(0xffd699, 12, 8, 0.4, 0.85, 1.5)
  canopy.position.set(-1.65, 3.7, -0.62)
  canopy.target.position.set(0, 0.48, 0.16)
  scene.add(canopy, canopy.target)

  const kurapika = child(scene, 'kurapika', 'seated')
  const pairo = child(scene, 'pairo', 'seated')
  kurapika.root.position.set(-0.39, 0, -0.125)
  pairo.root.position.set(0.415, 0, -0.13)
  kurapika.root.rotation.y = 0.31
  pairo.root.rotation.y = -0.32
  pairo.root.scale.multiplyScalar(0.95)
  kurtaTunic(kurapika, cloth, 0xdcd3bc)
  const kurapikaHeadHeight = kurapika.head.position.y + 0.051
  const neck = kurapika.root.getObjectByName('kurapika-neck')
  if (neck) {
    neck.scale.y *= 1.36
    neck.position.y += 0.022
  }
  kurtaTunic(pairo, 0x944e41, 0xcbb08f)
  pairoHair(pairo.head)
  receiveLight(kurapika.root)
  receiveLight(pairo.root)

  const book = new T.Group()
  const leftPage = bookPage(true)
  leftPage.position.set(-0.067, 0.012, 0)
  const rightPage = bookPage(false)
  rightPage.position.set(0.067, 0.012, 0)
  const cover = box([0.284, 0.021, 0.205], [0, -0.003, 0], 0x744838)
  const crease = box([0.005, 0.006, 0.194], [0, 0.012, 0], 0xb69b77)
  book.add(cover, leftPage, rightPage, crease)
  for (const side of [-1, 1]) {
    book.add(box([0.128, 0.012, 0.183], [side * 0.068, 0.004, 0], 0xc4af83))
  }
  book.scale.setScalar(1.34)
  book.position.set(0.03, 0.675, 0.229)
  scene.add(book)
  const sunset = new T.PointLight(0xd67d56, 0, 1.4, 1.8)
  sunset.position.set(-0.17, 0.855, 0.38)
  scene.add(sunset)

  const track = cameraTrack(
    [
      [-1.56, 1.21, 2.27],
      [-0.86, 1.12, 1.87],
      [-0.45, 1.16, 1.85],
    ],
    [
      [0.08, 0.68, -0.19],
      [0.025, 0.76, 0.071],
      [0.04, 0.85, 0.13],
    ],
  )
  return stage(
    scene,
    { camera: [-1.42, 1.26, 2.18], target: [0.08, 0.66, -0.19], lens: 35, track },
    (t) => {
      const turn = T.MathUtils.smoothstep(t, 0.17, 0.84)
      const notice = T.MathUtils.smoothstep(t, 0.94, 1.45)
      kurapika.update(t)
      pairo.update(t)
      for (const model of [kurapika, pairo]) {
        model.root.position.y = 0
        model.rig.figure.rotation.x += 0.11
        model.rig.arms.forEach((arm, index) => {
          arm.position.set(index === 0 ? -0.211 : 0.211, 1.345, 0.001)
        })
        const feet = ['foot-left', 'foot-right'].map((name) => model.root.getObjectByName(name)!)
        settleOn(model.root, feet, -0.019)
      }
      kurapika.head.position.y = kurapikaHeadHeight
      kurapika.head.rotation.x += 0.21 - 0.07 * turn
      const recall = T.MathUtils.smoothstep(t, 1.13, 1.64)
      kurapika.head.rotation.y += 0.072 * turn + 0.12 * recall
      kurapika.head.rotation.x -= 0.084 * recall
      sunset.intensity = 0.46 * recall
      pairo.head.rotation.x += 0.37 - 0.33 * notice
      pairo.head.rotation.y -= 0.28 * notice
      pairo.head.rotation.z += 0.049 * turn
      book.rotation.set(0.044, -0.085 - 0.14 * turn, 0)
      const leftEdge = book.localToWorld(new T.Vector3(-0.1 + 0.055 * turn, 0.055, -0.023))
      const rightEdge = book.localToWorld(new T.Vector3(0.139, 0.047, -0.034))
      rightEdge.x += 0.053 - 0.045 * turn
      rightEdge.y -= 0.019 + 0.013 * notice
      rightEdge.z -= 0.028
      reachChild(kurapika, 'right', { target: leftEdge, pose: 'point' })
      reachChild(pairo, 'left', { target: rightEdge, pose: 'relaxed' })
      const restOnThigh = (model: typeof kurapika, side: 'left' | 'right') => {
        const knee = model.rig.knees[side === 'left' ? 0 : 1]
        const target = knee.getWorldPosition(new T.Vector3())
        target.y += 0.082
        target.z -= 0.06
        reachChild(model, side, { target, pose: 'relaxed' })
      }
      restOnThigh(kurapika, 'left')
      restOnThigh(pairo, 'right')
    },
  )
}

const founders = [
  { id: 'pakunoda', at: [-2.62, 0.49, -1.55], yaw: 0.15, width: 0.9 },
  { id: 'shalnark', at: [-1.73, 0.036, -0.5], yaw: 0.16, width: 0.89 },
  { id: 'machi-komacine', at: [-1.04, 0.37, -1.74], yaw: 0.11, width: 0.9 },
  { id: 'feitan-portor', at: [-0.71, 0.007, -0.59], yaw: 0.19, width: 0.93, seat: 0.33 },
  { id: 'franklin-bordeau', at: [0.63, 0.22, -1.39], yaw: -0.11, width: 1.07, seat: 0.52 },
  { id: 'uvogin', at: [1.53, 0.075, -0.51], yaw: -0.13, width: 1.08 },
  { id: 'nobunaga-hazama', at: [2.56, 0.44, -1.72], yaw: -0.22, width: 0.96, seat: 0.78 },
] satisfies { id: string; at: Point; yaw: number; width: number; seat?: number }[]

export function founding() {
  const scene = interior({ color: 0xd9c4a4, darkness: 0.36 })
  scene.background = new T.Color(0x252023)
  scene.fog = new T.FogExp2(0x443630, 0.055)
  scrapTimber(scene)
  const members = founders.map(({ id, at: [x, level, z], yaw, width, seat }) => {
    const model = filmActor(id, scene, {
      room: 'meteor-city-founding',
      pose: seat ? 'seated' : 'idle',
    })
    model.root.position.set(x, level, z)
    model.root.rotation.y = yaw
    model.rig.figure.scale.x *= width
    model.rig.figure.scale.y *= id === 'uvogin' ? 1.06 : 0.95
    model.rig.head.scale.multiplyScalar(id === 'franklin-bordeau' || id === 'uvogin' ? 1.02 : 1.15)
    founderWardrobe(model, id)
    if (seat || level > 0.12) {
      const height = seat ?? level
      const crate = box([0.78, height, 0.63], [x, height / 2, z - 0.09], 0x5b483c)
      crate.rotation.y = yaw * 0.75
      const lid = box([0.84, 0.048, 0.69], [x, height - 0.024, z - 0.09], 0x8e7560)
      lid.rotation.y = crate.rotation.y
      scene.add(crate, lid)
    }
    if (level > 0.025 && !seat) {
      const plank = box([0.75, level, 0.52], [x, level / 2, z + 0.07], 0x746052)
      plank.rotation.y = yaw * 0.4
      scene.add(plank)
    }
    if (seat && level > 0.08) {
      const step = box([0.61, level, 0.37], [x, level / 2, z + 0.36], 0x6f5849)
      scene.add(step)
    }
    const contact = contactPatch(scene, { width: 0.65, depth: 0.54 })
    contact.position.set(x, level + 0.007, z + (seat ? 0.27 : 0))
    receiveLight(model.root)
    const shoes = ['foot-left', 'foot-right'].map((name) => model.root.getObjectByName(name)!)
    return { id, model, shoes, level, x, z }
  })
  const leader = filmActor('chrollo-lucilfer', scene, { room: 'meteor-city-founding' })
  leader.root.position.set(0, 0.007, 0.47)
  leader.root.rotation.y = Math.PI
  founderWardrobe(leader, 'chrollo-lucilfer')
  const leaderContact = contactPatch(scene, { width: 0.65, depth: 0.57 })
  leaderContact.position.set(0, 0.01, 0.47)
  const key = new T.SpotLight(0xffceac, 52, 12, 0.61, 0.88)
  key.position.set(0.13, 3.78, 1.2)
  key.target.position.set(0, 1.1, -1.02)
  const backdrop = new T.DirectionalLight(0xc8abb0, 0.61)
  backdrop.position.set(1.3, 2.5, -2.4)
  const foreground = new T.SpotLight(0xe4aa74, 5, 6, 0.68, 0.74, 1.7)
  foreground.position.set(-2.6, 2.3, -1.9)
  foreground.target.position.set(0, 0.8, 0.32)
  scene.add(key, key.target, backdrop, foreground, foreground.target)
  const openingCamera: Point = [-0.11, 1.53, 5.38]
  const groupAim: Point = [0, 1.23, -0.57]
  return stage(
    scene,
    {
      camera: openingCamera,
      target: groupAim,
      lens: 31,
      track: cameraTrack(
        [openingCamera, [-0.06, 1.55, 5.36], [0.04, 1.61, 5.26]],
        [groupAim, [0.014, 1.24, -0.54], [0.05, 1.24, -0.48]],
      ),
    },
    (t) => {
      const together = T.MathUtils.smoothstep(t, 0.04, 0.7)
      key.intensity = 46 + 8.5 * together
      leader.play(t)
      leader.rig.head.rotation.x += 0.075 * (1 - together)
      members.forEach(({ id, model, shoes, x, level, z }) => {
        const responds = T.MathUtils.smoothstep(t, 0.12 + Math.abs(x) * 0.05, 0.67)
        model.play(t * 0.59 + Math.abs(x) * 0.73)
        if (id === 'franklin-bordeau' || id === 'feitan-portor') {
          model.rig.figure.rotation.x = id === 'franklin-bordeau' ? 0.18 : 0.21
          model.rig.head.rotation.x -= 0.14
        }
        if (id === 'nobunaga-hazama' || id === 'feitan-portor') {
          for (const [index, leg] of model.rig.legs.entries()) {
            const side = index ? 1 : -1
            leg.rotation.y += side * 0.14
            leg.rotation.z += side * 0.17
          }
        }
        settleOn(model.root, shoes, level + 0.008)
        model.rig.head.rotation.y += x * -0.052 * responds
        model.face(t, {
          eye: id === 'feitan-portor' || id === 'franklin-bordeau' ? 0.72 : 0.88,
          brow: id === 'machi-komacine' ? -0.025 : 0.07 * responds,
        })
        if (id === 'uvogin') {
          hand(model, 0, { to: [x + 0.18, 1.48, z + 0.18], pose: 'fist' })
          hand(model, 1, { to: [x - 0.19, 1.38, z + 0.21], pose: 'fist' })
        }
        if (id === 'pakunoda') {
          hand(model, 0, { to: [x + 0.07, level + 0.97, z + 0.17], pose: 'relaxed' })
          hand(model, 1, { to: [x - 0.1, level + 0.93, z + 0.18], pose: 'relaxed' })
        }
        if (id === 'franklin-bordeau') {
          hand(model, 0, { to: [x - 0.15, level + 0.41, z + 0.4], pose: 'relaxed' })
          hand(model, 1, { to: [x + 0.18, level + 0.42, z + 0.4], pose: 'relaxed' })
        }
        if (id === 'feitan-portor') {
          hand(model, 0, { to: [x - 0.14, 0.48, z + 0.22], pose: 'relaxed' })
          hand(model, 1, { to: [x + 0.12, 0.49, z + 0.22], pose: 'relaxed' })
        }
        if (id === 'nobunaga-hazama') {
          hand(model, 0, { to: [x + 0.1, level + 0.83, z + 0.19], pose: 'relaxed' })
          hand(model, 1, { to: [x - 0.1, level + 0.86, z + 0.22], pose: 'relaxed' })
        }
        if (id === 'shalnark' || id === 'machi-komacine') {
          hand(model, 0, { to: [x - 0.17, level + 0.79, z + 0.13], pose: 'relaxed' })
          hand(model, 1, { to: [x + 0.17, level + 0.79, z + 0.13], pose: 'relaxed' })
        }
      })
    },
  )
}
