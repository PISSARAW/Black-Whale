import * as THREE from 'three'
import { humanJointSlots } from '../../../src/lib/tour/humanAnimation'
import { humanHandRig } from '../../../src/lib/tour/humanHandRig'
import { ease, face, performer } from '../cast'
import { frame, v } from '../escapeCamera'
import { arc, type MouthAt } from '../passage'
import { touch } from '../wormMotion'
import { cube, justiceDeck, justiceHall, practical, protectedRoom, spoken, type Speech, type SpeechAt } from './secondWaveJustice'

export const duration = 17
const lines: Speech[] = [['kaiser', 0, 2.128], ['kaiser', 3.32, 4.636], ['kaiser', 6.18, 10.55],
  ['kaiser', 11.15, 15.261], ['steiner', 15.42, 17]]

function controller() {
  const box = new THREE.Group()
  box.add(cube([.076, .153, .032], 0x272c38))
  const button = new THREE.Mesh(new THREE.CylinderGeometry(.019, .019, .012, 32), new THREE.MeshStandardMaterial({ color: 0xb8504b, roughness: .42 }))
  button.rotation.x = Math.PI / 2
  button.position.set(0, .027, .019)
  box.add(button, cube([.021, .009, .004], 0x898a8c, v(0, -.038, .018)))
  return box
}

type Officers = { kaiser: ReturnType<typeof performer>; steiner: ReturnType<typeof performer>; remote: THREE.Group }

function people(t: number, { kaiser, steiner, remote }: Officers, mouth: MouthAt) {
  const offers = ease(4.69, 6.38, t)
  const receives = ease(7.51, 8.98, t)
  const approaches = arc(t, [8.16, 9.19, 14.25, 15.89])
  kaiser.update(t + 4.52)
  steiner.update(t + 4.12)
  remote.visible = t > 4.66
  kaiser.root.position.x = -.20 + .13 * offers
  remote.position.set(.22 + .17 * offers + .48 * receives, 1.09 + .08 * offers - .047 * receives, .728 - .27 * receives)
  remote.rotation.set(.25, -.53 + .89 * receives, -.08 + .12 * receives)
  kaiser.head.rotation.y += .085 * offers
  steiner.head.rotation.x += .21 * offers - .14 * ease(14.9, 16.32, t)
  face(kaiser, { t, mouth: mouth('kaiser'), details: { brow: .43, mouthPress: .19 } })
  face(steiner, { t: t + .92, mouth: mouth('steiner'), details: { brow: .52, gazeY: -.009 * offers } })
  holdBox(kaiser, { remote, amount: .98 * offers * (1 - receives), direction: 1 })
  holdBox(steiner, { remote, amount: .99 * receives, direction: -1 })
  stopAbove(steiner, remote, approaches)
}

function stopAbove(who: ReturnType<typeof performer>, box: THREE.Group, amount: number) {
  const contact = { point: box.localToWorld(v(.032, -.018, .082)), amount: .98 * amount,
    fingers: v(.015, .79, -.36), palm: v(-.37, -.41, -.83), pole: v(1.38, .86, .66), pose: 'book' as const }
  touch(who, 1, contact)
  const wrist = humanJointSlots(who.rig).hands[1]
  const hand = humanHandRig(wrist)
  if (!hand || amount < .01) return
  hand.thumb.proximal.rotation.x -= .47 * amount
  const point = hand.thumb.distal.localToWorld(v(0, -.011, 0))
  const stop = box.localToWorld(v(.007, .026, .037))
  touch(who, 1, { ...contact, point: wrist.getWorldPosition(v()).addScaledVector(stop.sub(point), amount) })
  hand.thumb.proximal.rotation.x -= .47 * amount
}

function holdBox(who: ReturnType<typeof performer>, { remote, amount, direction }: { remote: THREE.Group; amount: number; direction: number }) {
  const point = remote.localToWorld(v(-.038 * direction, -.039, -.021))
  const pole = who.root.localToWorld(v(-.21 * direction, .93, .31))
  touch(who, direction === 1 ? 1 : 0, { point, amount, fingers: v(.40 * direction, .65, .12),
    palm: v(.33 * direction, -.25, -.83), pole, pose: 'relaxed' })
}

export function build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const { scene, clear } = justiceDeck([protectedRoom, justiceHall], v(-11, 0, -1.25))
  clear(protectedRoom)
  const remote = controller()
  const kaiser = performer({ id: 'kaiser', position: [-.20, 0, 1.19], heading: 1.57 })
  const steiner = performer({ id: 'steiner', position: [1.07, 0, .72], heading: -1.10 })
  scene.add(kaiser.root, steiner.root, remote)
  practical(scene, { at: v(.42, 2.60, 1.42), color: 0xffd3a0, intensity: 11.3, distance: 5.3 })
  practical(scene, { at: v(2.8, 2.74, -1.03), color: 0xb4c3e6, intensity: 5.1, distance: 5.7 })
  practical(scene, { at: v(-3.3, 2.62, -1.02), color: 0x8097c1, intensity: 3.7, distance: 4.8 })
  const section = cube([.065, 2.6, .19], 0x242126, v(-1.54, 1.28, -.02))
  scene.add(section)
  const sectionPlane = new THREE.Plane(v(1, 0, 0), 25)
  renderer.clippingPlanes = [sectionPlane]
  return (t: number, speechAt?: SpeechAt) => {
    people(t, { kaiser, steiner, remote }, speechAt?.(t) ?? spoken(t, lines))
    const down = ease(3.71, 7.38, t)
    const peel = ease(9.22, 11.59, t)
    const cross = ease(10.62, 13.91, t)
    const at = v(-.72, 1.57, 2.5).lerp(v(.14, 1.34, 1.86), down)
    at.x -= 2.30 * peel
    at.y -= .10 * cross
    at.z -= 1.892 * cross
    const aim = v(.38, 1.41, .98).lerp(remote.position, down).lerp(v(1.65, 1.08, .018), cross)
    camera.near = .025 + .43 * cross
    sectionPlane.constant = 25 - 23.51 * ease(10.02, 12.91, t)
    frame(camera, { at, look: aim, fov: 49 - 22 * down + 38 * cross })
    renderer.render(scene, camera)
  }
}
