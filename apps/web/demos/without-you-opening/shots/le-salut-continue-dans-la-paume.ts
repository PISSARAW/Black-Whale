import * as THREE from 'three'
import { humanJointSlots } from '../../../src/lib/tour/humanAnimation'
import { ease, face, performer, type Performer } from '../cast'
import { greet, linkedHands, type Wave } from '../greeting'
import { arc } from '../passage'
import { celebration } from '../sets'
import { touch } from '../wormMotion'
import { frame, head, v } from './secondWaveFinaleShared'

export const duration = 9
type Point = [number, number, number]
type Ensemble = { person: Performer; wave?: Wave }
const royals: { id: string; at: Point; wave?: Wave }[] = [
  { id: 'prince-tserriednich', at: [-5.78, 0, -.19] },
  { id: 'prince-benjamin', at: [-4.65, 0, .34], wave: { hand: 0, phase: 1.49, size: .38, lift: .2, hold: true } },
  { id: 'prince-tubeppa', at: [-3.69, 0, -.52], wave: { hand: 0, phase: .74, size: .38, lift: .2, hold: true } },
  { id: 'prince-halkenburg', at: [-2.74, 0, -.61], wave: { hand: 1, phase: -.32, size: .7 } },
  { id: 'prince-momoze', at: [-3.3, 0, .02], wave: { hand: 0, phase: 2.8, size: .65 } },
  { id: 'prince-marayam', at: [-2.53, 0, .43] },
  { id: 'prince-zhanglei', at: [-1.62, 0, .13] },
  { id: 'beyond-netero', at: [1.64, 0, .29], wave: { hand: 1, phase: .59, size: .57, lift: .23, hold: true } },
  { id: 'prince-camilla', at: [3.06, 0, .25] },
  { id: 'prince-salesale', at: [4.13, 0, -.47], wave: { hand: 1, phase: .2, size: .76 } },
  { id: 'prince-tyson', at: [4.27, 0, .39], wave: { hand: 1, phase: 1.18, size: 1.05 } },
  { id: 'prince-luzurus', at: [5.43, 0, -.02] },
]

function colour(who: Performer, jacket: number) {
  const copies = new Map<THREE.Material, THREE.Material>()
  who.root.traverse((node) => {
    if (!(node instanceof THREE.Mesh) || !(node.material instanceof THREE.MeshBasicMaterial)) return
    const hex = node.material.color.getHex()
    if (hex !== 0xe8dfd4 && hex !== 0x655462) return
    const original = node.material
    let result = copies.get(original)
    if (!result) {
      const pigment = original.clone()
      pigment.color.setHex(hex === 0xe8dfd4 ? jacket : 0x9d7883)
      result = pigment
      copies.set(original, result)
    }
    node.material = result
  })
}

function cast(scene: THREE.Scene) {
  const kacho = performer({ id: 'prince-kacho', position: [.344, 0, .07], heading: -.08, royalCostume: 'twins-banquet' })
  const fugetsu = performer({ id: 'prince-fugetsu', position: [-.339, 0, .06], heading: .06, royalCostume: 'twins-banquet' })
  colour(kacho, 0x453143)
  colour(fugetsu, 0x39374a)
  for (const [who, side] of [[kacho, 0], [fugetsu, 1]] as const) {
    humanJointSlots(who.rig).hands[side]!.traverse((node) => {
      if (!(node instanceof THREE.Mesh) || !(node.material instanceof THREE.MeshBasicMaterial)) return
      const skin = node.material.clone()
      skin.color.multiply(side ? new THREE.Color(.71, .73, .82) : new THREE.Color(.81, .78, .82))
      node.material = skin
    })
  }
  const ensemble: Ensemble[] = royals.map(({ id, at, wave }) => ({
    person: performer({ id, position: at, heading: .10 * Math.sign(at[0]) }), wave,
  }))
  ensemble.push({ person: performer({ id: 'queen-oito', position: [2.22, 0, -.69], heading: -.08, gesture: 'cradle' }) })
  ensemble.push({ person: performer({ id: 'prince-woble', position: [2.3, 1.23, -.4], heading: -.08, pose: 'held' }) })
  scene.add(kacho.root, fugetsu.root, ...ensemble.map(({ person }) => person.root))
  return { kacho, fugetsu, ensemble }
}

function publicLight(scene: THREE.Scene) {
  const rim = new THREE.DirectionalLight(0xffd8b7, 1.2)
  rim.position.set(2.6, 5.3, 3.43)
  const canvas = document.createElement('canvas')
  canvas.width = 8
  canvas.height = 128
  const ink = canvas.getContext('2d')!
  const gradient = ink.createLinearGradient(0, 0, 0, canvas.height)
  gradient.addColorStop(0, '#6d83a3')
  gradient.addColorStop(.67, '#acc0ce')
  gradient.addColorStop(1, '#d6bcaa')
  ink.fillStyle = gradient
  ink.fillRect(0, 0, 8, 128)
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  scene.background = map
  scene.add(rim)
}

function openingHands(t: number, { kacho, fugetsu }: ReturnType<typeof cast>) {
  const asks = ease(.15, .95, t)
  const answers = ease(.72, 1.52, t)
  const joins = 1 - ease(1.71, 2.68, t)
  touch(kacho, 0, { point: v(.074 - .026 * asks, .914, .197), amount: joins,
    fingers: v(-.50 * asks, -.86, -.12), palm: v(-.51, -.12, .83), pole: v(.23, 1.15, -.18) })
  touch(fugetsu, 1, { point: v(-.056 + .019 * answers, .895 + .016 * answers, .136 + .033 * answers), amount: joins,
    fingers: v(.42 * answers, -.91, .095), palm: v(.66, -.20, .68), pole: v(-.22, 1.11, -.16) })
}

function looks(t: number, stage: ReturnType<typeof cast>, continuous = false) {
  const { kacho, fugetsu, ensemble } = stage
  kacho.update(t)
  fugetsu.update(t + .53)
  const pressure = arc(t, [1.09, 1.65, 2.03, 2.54])
  const returns = arc(t, [2.73, 3.23, 3.53, 4.22])
  kacho.rig.figure.rotation.z += .038 * pressure
  kacho.head.rotation.y -= .14 * pressure + .19 * returns + (continuous ? .34 * pressure : 0)
  fugetsu.head.rotation.y += (continuous ? .47 : .29) * returns
  fugetsu.head.rotation.x += .068 * returns
  face(kacho, { t, smile: .57 + .15 * pressure, look: -.29 * pressure -.26 * returns,
    details: { brow: .11, mouthPress: .09 } })
  face(fugetsu, { t: t + .72, smile: .29 + .35 * returns, look: .61 * returns,
    details: { brow: .15, mouthPress: .11 } })
  linkedHands(t < 2.55 ? t : t + 1.48 * ease(2.56, 3.62, t), { kacho, fugetsu })
  if (continuous) openingHands(t, stage)
  greet(kacho, t, { hand: 1, phase: 1.23, size: .91, lift: .035 })
  greet(fugetsu, t, { hand: 0, phase: -.67, size: .59, lift: -.03, glance: true })
  for (const [i, { person, wave }] of ensemble.entries()) {
    person.update(t + i * .26)
    if (wave) greet(person, t, wave)
  }
}

function lens(t: number, camera: THREE.PerspectiveCamera, cast: ReturnType<typeof cast>) {
  const raises = ease(.89, 5.31, t)
  const widens = ease(4.74, 8.96, t)
  const hands = v(.012, .889, .175)
  const pair = head(cast.kacho).lerp(head(cast.fugetsu), .50)
  const at = v(-.075, 1.04, .57).lerp(v(.04, 1.55, 2.13), raises).lerp(v(.31, 2.42, 7.5), widens)
  const aim = hands.lerp(pair.add(v(.021, -.15, -.06)), raises).lerp(v(.03, .84, .07), widens)
  frame(camera, { at, aim, fov: 29 + 10 * raises + 17 * widens })
}

function audience(scene: THREE.Scene) {
  return Array.from({ length: 36 }, (_, i) => {
    const row = Math.floor(i / 12)
    const person = performer({ id: `citizen-at-departure-${i}`, heading: Math.PI + .12 * Math.sin(i),
      position: [(i % 12 - 5.5) * .83 + .21 * (row % 2), -1.42, 3.8 + row * 1.22 + .16 * Math.cos(i * 2)] })
    scene.add(person.root)
    return person
  })
}

function crowdLens(t: number, camera: THREE.PerspectiveCamera, stage: ReturnType<typeof cast>) {
  const rises = ease(0, 4.8, t)
  const opens = ease(4.1, 10.85, t)
  const focus = head(stage.kacho).lerp(head(stage.fugetsu), .5).add(v(0, -.105, 0))
  const aim = v(.013, .894, .164).lerp(focus, rises).lerp(v(0, .65, .65), opens)
  const at = v(-.24, 1.09, .68).lerp(v(-.12, 1.59, 2.0), rises).lerp(v(-.48, 2.95, 12.7), opens)
  frame(camera, { at, aim, fov: 37 + 3 * rises + 9 * opens })
}

export function ceremony(renderer: THREE.WebGLRenderer, source: THREE.PerspectiveCamera, continuous: boolean) {
  const scene = new THREE.Scene()
  publicLight(scene)
  scene.add(celebration())
  const camera = source.clone()
  const stage = cast(scene)
  const spectators = continuous ? audience(scene) : []
  return (t: number) => {
    looks(t, stage, continuous)
    spectators.forEach((person, i) => {
      person.update(t + i * .49)
      person.rig.arms[i % 2].rotation.x -= .22 + .16 * Math.sin(t * (1.6 + .11 * (i % 5)) + i)
    })
    if (continuous) crowdLens(t, camera, stage)
    else lens(t, camera, stage)
    renderer.render(scene, camera)
  }
}

export function build(renderer: THREE.WebGLRenderer, source: THREE.PerspectiveCamera) {
  return ceremony(renderer, source, false)
}
