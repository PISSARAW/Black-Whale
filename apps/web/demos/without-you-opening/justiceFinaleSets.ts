import { shoeShades } from './physicalContact'
import * as THREE from 'three'
import { JUSTICE_HALL, JUSTICE_VISITATION } from '../../src/lib/tour/justiceBureauView'
import { performer } from './cast'
import { justiceStage } from './justiceEnding'
import { invitationsStage } from './justiceInvitations'
import { justiceMelody, justiceShoulders } from './room1010Set'

export const point = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
type Position = [number, number, number]
const material = (color: number) => new THREE.MeshStandardMaterial({ color, roughness: .83 })

function card(width: number, height: number, color: number) {
  const group = new THREE.Group()
  const paper = new THREE.Mesh(new THREE.BoxGeometry(width, height, .006), material(color))
  group.add(paper)
  return group
}

export function envelope(open = false) {
  const root = card(.205, .108, 0xe9dbc0)
  const flap = new THREE.BufferGeometry().setFromPoints([
    point(-.101, .05, .004), point(.101, .05, .004), point(0, -.029, .004),
  ])
  flap.computeVertexNormals()
  const fold = new THREE.Mesh(flap, new THREE.MeshStandardMaterial({ color: 0xd1bc9f, side: THREE.DoubleSide }))
  const seal = new THREE.Mesh(new THREE.CircleGeometry(.013, 20), material(0x782d38))
  seal.position.set(0, -.023, .006)
  root.add(fold, seal)
  if (open) {
    const sheet = card(.173, .235, 0xe9e0c6)
    sheet.position.set(0, .068, .009)
    const ink = material(0x5e5650)
    for (let row = 0; row < 8; row++) {
      const line = new THREE.Mesh(new THREE.PlaneGeometry(row % 3 === 2 ? .109 : .137, .0019), ink)
      line.position.set(-.003, .10 - .022 * row, .004)
      sheet.add(line)
    }
    root.add(sheet)
  }
  return root
}

function subject(id: string, position: Position, heading: number, seated = false) {
  return performer({ id, position, heading, pose: seated ? 'seated' : 'idle' })
}

function sister(id: 'kacho' | 'fugetsu', position: Position, heading: number) {
  const actor = performer({ id: 'prince-' + id, position, heading, royalCostume: 'twins-banquet' })
  justiceShoulders(actor)
  return actor
}

export function lit(scene: THREE.Scene, color: number, at: Position, power: number) {
  const light = new THREE.PointLight(color, power, 16, 1.65)
  light.position.set(...at)
  scene.add(light)
}

export function interviews() {
  const { scene } = justiceStage(JUSTICE_VISITATION, 5.8, 9.35)
  const melody = subject('melody', [0, 0, 1.14], Math.PI)
  justiceMelody(melody)
  const zhang = subject('prince-zhanglei', [-.14, .13, -.77], .09, true)
  const vantine = subject('vantine', [-.14, 0, -.91], .10)
  const guard = subject('royal-army-guard', [-2.02, 0, 1.93], .70)
  const attorney = subject('justice-attorney', [1.30, 0, -.36], -.78)
  const observer = subject('court-attorney', [-1.49, 0, -.06], .90)
  const recorder = new THREE.Mesh(new THREE.BoxGeometry(.108, .030, .164), material(0x25282d))
  recorder.position.set(.59, .849, .26)
  const led = new THREE.Mesh(new THREE.SphereGeometry(.004), new THREE.MeshBasicMaterial({ color: 0xe96353 }))
  led.position.set(.026, .016, .047)
  recorder.add(led)
  const coin = new THREE.Group()
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(.028, .028, .005, 36),
    new THREE.MeshStandardMaterial({ color: 0xc59a48, metalness: .58, roughness: .34 }))
  const face = new THREE.Mesh(new THREE.TorusGeometry(.021, .0017, 8, 32), material(0xf4cf7a))
  face.rotation.x = -Math.PI / 2
  face.position.y = .003
  const centre = new THREE.Mesh(new THREE.CylinderGeometry(.0065, .0065, .001, 8), material(0x9b7139))
  centre.position.y = .003
  coin.add(rim, face, centre)
  scene.add(melody.root, zhang.root, vantine.root, guard.root, attorney.root, observer.root, recorder, coin)
  lit(scene, 0xe4e7ff, [0.4, 2.75, 1.6], 13)
  lit(scene, 0xffe0ae, [-1.15, 2.62, -1.5], 10)
  return { scene, melody, zhang, vantine, guard, attorney, observer, coin }
}

function phonePhoto() {
  const root = new THREE.Group()
  const caseMesh = new THREE.Mesh(new THREE.BoxGeometry(.109, .184, .014), material(0x454451))
  const image = document.createElement('canvas')
  image.width = 324
  image.height = 560
  const ink = image.getContext('2d')!
  const light = ink.createLinearGradient(0, 0, 320, 560)
  light.addColorStop(0, '#383339')
  light.addColorStop(1, '#73605b')
  ink.fillStyle = light
  ink.fillRect(0, 0, 324, 560)
  const skin = ink.createLinearGradient(30, 170, 290, 440)
  skin.addColorStop(0, '#bda391')
  skin.addColorStop(.60, '#e0c8b5')
  skin.addColorStop(1, '#a48374')
  ink.fillStyle = skin
  ink.beginPath()
  ink.moveTo(108, 98)
  ink.quadraticCurveTo(147, 104, 179, 90)
  ink.quadraticCurveTo(183, 163, 231, 168)
  ink.quadraticCurveTo(274, 174, 304, 225)
  ink.lineTo(313, 481)
  ink.quadraticCurveTo(174, 500, 16, 478)
  ink.lineTo(17, 229)
  ink.quadraticCurveTo(35, 180, 86, 165)
  ink.quadraticCurveTo(103, 149, 108, 98)
  ink.fill()
  ink.fillStyle = '#30252d'
  ink.beginPath()
  ink.moveTo(50, 45)
  ink.quadraticCurveTo(135, 4, 229, 62)
  ink.quadraticCurveTo(230, 117, 189, 149)
  ink.quadraticCurveTo(143, 145, 102, 129)
  ink.quadraticCurveTo(64, 108, 50, 45)
  ink.fill()
  const bruise = ink.createRadialGradient(224, 261, 1, 224, 261, 12)
  bruise.addColorStop(0, '#58383f')
  bruise.addColorStop(.43, '#996472')
  bruise.addColorStop(1, '#99647200')
  ink.fillStyle = bruise
  ink.fillRect(209, 247, 30, 30)
  ink.fillStyle = '#2e2b32'
  ink.fillRect(0, 494, 324, 66)
  ink.strokeStyle = '#514e56'
  ink.beginPath()
  ink.moveTo(132, 532)
  ink.lineTo(191, 532)
  ink.stroke()
  const texture = new THREE.CanvasTexture(image)
  texture.colorSpace = THREE.SRGBColorSpace
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(.096, .165),
    new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }))
  screen.position.z = .008
  root.add(caseMesh, screen)
  return root
}

export function strategy() {
  const room = invitationsStage()
  const phone = phonePhoto()
  room.scene.add(phone)
  return { ...room, phone, shadeKacho: shoeShades(room.scene, room.kacho) }
}

function royal(number: number, room: 'living' | 'entrance', [x, z]: [number, number]) {
  return justiceStage(`tier-1-royal-residential-sector-room-${number}-${room}`, x, z)
}

export function benjaminEntry() {
  const { scene } = royal(1001, 'entrance', [0, -6.25])
  const fugetsu = sister('fugetsu', [-.48, 0, -.78], .03)
  const kaiser = subject('kaiser', [.37, 0, -.46], -.10)
  const butch = subject('butch', [.25, 0, 1.37], Math.PI + .05)
  scene.add(fugetsu.root, kaiser.root, butch.root)
  lit(scene, 0xc3d9ff, [.1, 2.65, -.25], 14)
  return { scene, fugetsu, kaiser, butch }
}

export function benjaminVisit() {
  const { scene, architecture } = royal(1001, 'living', [-5.8, -1.4])
  const prince = subject('prince-benjamin', [0, .04, 0], .05, true)
  const fugetsu = sister('fugetsu', [1.53, 0, 1.27], -2.07)
  const kaiser = subject('kaiser', [2.17, 0, 1.55], -2.19)
  const butch = subject('butch', [-1.32, 0, .38], .54)
  const letter = envelope()
  scene.add(prince.root, fugetsu.root, kaiser.root, butch.root, letter)
  lit(scene, 0xf5d1bb, [2.22, 2.7, 1.1], 14)
  lit(scene, 0xb6bcdf, [-1.40, 2.43, -.81], 8)
  return { scene, architecture, prince, fugetsu, kaiser, letter }
}

export function otherVisit(number: 1005 | 1006) {
  const tubeppa = number === 1005
  const { scene } = royal(number, 'living', [-6, tubeppa ? 1.5 : 1.1])
  const prince = subject(tubeppa ? 'prince-tubeppa' : 'prince-tyson', [.44, .06, 0], .38, true)
  const fugetsu = sister('fugetsu', [1.49, 0, .79], -1.99)
  const letter = envelope()
  scene.add(prince.root, fugetsu.root, letter)
  lit(scene, tubeppa ? 0xc1ddcd : 0xffc6d8, [1.14, 2.16, .88], 13)
  return { scene, prince, fugetsu, letter }
}

export function luzurusVisit() {
  const { scene } = royal(1007, 'living', [6.9, 2.8])
  const prince = subject('prince-luzurus', [.11, .01, 0], -Math.PI / 2, true)
  const fugetsu = sister('fugetsu', [1.37, 0, .52], -1.93)
  const kaiser = subject('kaiser', [1.44, 0, 1.46], -2.16)
  const basho = subject('basho', [-.67, 0, 1.67], .72)
  const letter = envelope()
  scene.add(prince.root, fugetsu.root, kaiser.root, basho.root, letter)
  lit(scene, 0xffc388, [1.44, 2.43, -.36], 14)
  lit(scene, 0xbab2e7, [-1.02, 2.5, 1.61], 9)
  return { scene, prince, fugetsu, kaiser, basho, letter }
}

export function bashoVisit() {
  const { scene } = justiceStage(JUSTICE_HALL, 0, -2.125)
  const fugetsu = sister('fugetsu', [0, 0, -.27], Math.PI / 2)
  const kaiser = subject('kaiser', [.73, 0, -.30], Math.PI / 2)
  const basho = subject('basho', [2.16, 0, .38], -Math.PI / 2)
  const charm = card(.066, .122, 0xdcd4b9)
  const ink = material(0x66554d)
  for (let row = 0; row < 4; row++) {
    const line = new THREE.Mesh(new THREE.PlaneGeometry(.008, .032 - row * .004), ink)
    line.position.set(-.017 + .011 * row, .017 - row * .005, .0035)
    line.rotation.z = -.11
    charm.add(line)
  }
  scene.add(fugetsu.root, kaiser.root, basho.root, charm)
  lit(scene, 0xc1cced, [.4, 2.72, .14], 10)
  lit(scene, 0xf4dfbf, [2.7, 2.4, .07], 12)
  return { scene, fugetsu, kaiser, basho, charm }
}

export function kurapikaLetter() {
  const { scene } = royal(1014, 'living', [8.5, 3.4])
  const kurapika = subject('kurapika', [.10, .03, 1.50], Math.PI, true)
  const oito = subject('queen-oito', [-1.20, 0, .58], 1.07)
  const letter = envelope(true)
  scene.add(kurapika.root, oito.root, letter)
  lit(scene, 0xffdcac, [-.68, 2.65, .37], 17)
  lit(scene, 0xadbfe9, [1.12, 2.81, 1.63], 8)
  return { scene, kurapika, oito, letter }
}
