import { shoeShades } from './physicalContact'
import * as THREE from 'three'
import { JUSTICE_HALL, JUSTICE_VISITATION } from '../../src/lib/tour/justiceBureauView'
import { performer } from './cast'
import { justiceStage } from './justiceEnding'
import { invitationsStage } from './justiceInvitations'
import { justiceMelody, justiceShoulders } from './room1010Set'

export const point = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
type Position = [number, number, number]
const material = (color: number) => new THREE.MeshStandardMaterial({ color, roughness: 0.83 })

function card(width: number, height: number, color: number) {
  const group = new THREE.Group()
  const paper = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.006), material(color))
  group.add(paper)
  return group
}

export function envelope(open = false) {
  const root = card(0.205, 0.108, 0xe9dbc0)
  const flap = new THREE.BufferGeometry().setFromPoints([
    point(-0.101, 0.05, 0.004),
    point(0.101, 0.05, 0.004),
    point(0, -0.029, 0.004),
  ])
  flap.computeVertexNormals()
  const fold = new THREE.Mesh(
    flap,
    new THREE.MeshStandardMaterial({ color: 0xd1bc9f, side: THREE.DoubleSide }),
  )
  const seal = new THREE.Mesh(new THREE.CircleGeometry(0.013, 20), material(0x782d38))
  seal.position.set(0, -0.023, 0.006)
  root.add(fold, seal)
  if (open) {
    const sheet = card(0.173, 0.235, 0xe9e0c6)
    sheet.position.set(0, 0.068, 0.009)
    const ink = material(0x5e5650)
    for (let row = 0; row < 8; row++) {
      const line = new THREE.Mesh(
        new THREE.PlaneGeometry(row % 3 === 2 ? 0.109 : 0.137, 0.0019),
        ink,
      )
      line.position.set(-0.003, 0.1 - 0.022 * row, 0.004)
      sheet.add(line)
    }
    root.add(sheet)
  }
  return root
}

function subject(
  id: string,
  position: Position,
  { heading, seated = false }: { heading: number; seated?: boolean },
) {
  return performer({ id, position, heading, pose: seated ? 'seated' : 'idle' })
}

function sister(id: 'kacho' | 'fugetsu', position: Position, heading: number) {
  const actor = performer({ id: 'prince-' + id, position, heading, royalCostume: 'twins-banquet' })
  justiceShoulders(actor)
  return actor
}

export function lit(
  scene: THREE.Scene,
  color: number,
  { at, power }: { at: Position; power: number },
) {
  const light = new THREE.PointLight(color, power, 16, 1.65)
  light.position.set(...at)
  scene.add(light)
}

export function interviews() {
  const { scene } = justiceStage(JUSTICE_VISITATION, 5.8, 9.35)
  const melody = subject('melody', [0, 0, 1.14], { heading: Math.PI })
  justiceMelody(melody)
  const zhang = subject('prince-zhanglei', [-0.14, 0.13, -0.77], { heading: 0.09, seated: true })
  const vantine = subject('vantine', [-0.14, 0, -0.91], { heading: 0.1 })
  const guard = subject('royal-army-guard', [-2.02, 0, 1.93], { heading: 0.7 })
  const attorney = subject('justice-attorney', [1.3, 0, -0.36], { heading: -0.78 })
  const observer = subject('court-attorney', [-1.49, 0, -0.06], { heading: 0.9 })
  const recorder = new THREE.Mesh(new THREE.BoxGeometry(0.108, 0.03, 0.164), material(0x25282d))
  recorder.position.set(0.59, 0.849, 0.26)
  const led = new THREE.Mesh(
    new THREE.SphereGeometry(0.004),
    new THREE.MeshBasicMaterial({ color: 0xe96353 }),
  )
  led.position.set(0.026, 0.016, 0.047)
  recorder.add(led)
  const coin = new THREE.Group()
  const rim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.028, 0.005, 36),
    new THREE.MeshStandardMaterial({ color: 0xc59a48, metalness: 0.58, roughness: 0.34 }),
  )
  const face = new THREE.Mesh(new THREE.TorusGeometry(0.021, 0.0017, 8, 32), material(0xf4cf7a))
  face.rotation.x = -Math.PI / 2
  face.position.y = 0.003
  const centre = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0065, 0.0065, 0.001, 8),
    material(0x9b7139),
  )
  centre.position.y = 0.003
  coin.add(rim, face, centre)
  scene.add(
    melody.root,
    zhang.root,
    vantine.root,
    guard.root,
    attorney.root,
    observer.root,
    recorder,
    coin,
  )
  lit(scene, 0xe4e7ff, { at: [0.4, 2.75, 1.6], power: 13 })
  lit(scene, 0xffe0ae, { at: [-1.15, 2.62, -1.5], power: 10 })
  return { scene, melody, zhang, vantine, guard, attorney, observer, coin }
}

function phonePhoto() {
  const root = new THREE.Group()
  const caseMesh = new THREE.Mesh(new THREE.BoxGeometry(0.109, 0.184, 0.014), material(0x454451))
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
  skin.addColorStop(0.6, '#e0c8b5')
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
  bruise.addColorStop(0.43, '#996472')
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
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.096, 0.165),
    new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }),
  )
  screen.position.z = 0.008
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
  const fugetsu = sister('fugetsu', [-0.48, 0, -0.78], 0.03)
  const kaiser = subject('kaiser', [0.37, 0, -0.46], { heading: -0.1 })
  const butch = subject('butch', [0.25, 0, 1.37], { heading: Math.PI + 0.05 })
  scene.add(fugetsu.root, kaiser.root, butch.root)
  lit(scene, 0xc3d9ff, { at: [0.1, 2.65, -0.25], power: 14 })
  return { scene, fugetsu, kaiser, butch }
}

export function benjaminVisit() {
  const { scene, architecture } = royal(1001, 'living', [-5.8, -1.4])
  const prince = subject('prince-benjamin', [0, 0.04, 0], { heading: 0.05, seated: true })
  const fugetsu = sister('fugetsu', [1.53, 0, 1.27], -2.07)
  const kaiser = subject('kaiser', [2.17, 0, 1.55], { heading: -2.19 })
  const butch = subject('butch', [-1.32, 0, 0.38], { heading: 0.54 })
  const letter = envelope()
  scene.add(prince.root, fugetsu.root, kaiser.root, butch.root, letter)
  lit(scene, 0xf5d1bb, { at: [2.22, 2.7, 1.1], power: 14 })
  lit(scene, 0xb6bcdf, { at: [-1.4, 2.43, -0.81], power: 8 })
  return { scene, architecture, prince, fugetsu, kaiser, letter }
}

export function otherVisit(number: 1005 | 1006) {
  const tubeppa = number === 1005
  const { scene } = royal(number, 'living', [-6, tubeppa ? 1.5 : 1.1])
  const prince = subject(tubeppa ? 'prince-tubeppa' : 'prince-tyson', [0.44, 0.06, 0], {
    heading: 0.38,
    seated: true,
  })
  const fugetsu = sister('fugetsu', [1.49, 0, 0.79], -1.99)
  const letter = envelope()
  scene.add(prince.root, fugetsu.root, letter)
  lit(scene, tubeppa ? 0xc1ddcd : 0xffc6d8, { at: [1.14, 2.16, 0.88], power: 13 })
  return { scene, prince, fugetsu, letter }
}

export function luzurusVisit() {
  const { scene } = royal(1007, 'living', [6.9, 2.8])
  const prince = subject('prince-luzurus', [0.11, 0.01, 0], { heading: -Math.PI / 2, seated: true })
  const fugetsu = sister('fugetsu', [1.37, 0, 0.52], -1.93)
  const kaiser = subject('kaiser', [1.44, 0, 1.46], { heading: -2.16 })
  const basho = subject('basho', [-0.67, 0, 1.67], { heading: 0.72 })
  const letter = envelope()
  scene.add(prince.root, fugetsu.root, kaiser.root, basho.root, letter)
  lit(scene, 0xffc388, { at: [1.44, 2.43, -0.36], power: 14 })
  lit(scene, 0xbab2e7, { at: [-1.02, 2.5, 1.61], power: 9 })
  return { scene, prince, fugetsu, kaiser, basho, letter }
}

export function bashoVisit() {
  const { scene } = justiceStage(JUSTICE_HALL, 0, -2.125)
  const fugetsu = sister('fugetsu', [0, 0, -0.27], Math.PI / 2)
  const kaiser = subject('kaiser', [0.73, 0, -0.3], { heading: Math.PI / 2 })
  const basho = subject('basho', [2.16, 0, 0.38], { heading: -Math.PI / 2 })
  const charm = card(0.066, 0.122, 0xdcd4b9)
  const ink = material(0x66554d)
  for (let row = 0; row < 4; row++) {
    const line = new THREE.Mesh(new THREE.PlaneGeometry(0.008, 0.032 - row * 0.004), ink)
    line.position.set(-0.017 + 0.011 * row, 0.017 - row * 0.005, 0.0035)
    line.rotation.z = -0.11
    charm.add(line)
  }
  scene.add(fugetsu.root, kaiser.root, basho.root, charm)
  lit(scene, 0xc1cced, { at: [0.4, 2.72, 0.14], power: 10 })
  lit(scene, 0xf4dfbf, { at: [2.7, 2.4, 0.07], power: 12 })
  return { scene, fugetsu, kaiser, basho, charm }
}

export function kurapikaLetter() {
  const { scene } = royal(1014, 'living', [8.5, 3.4])
  const kurapika = subject('kurapika', [0.1, 0.03, 1.5], { heading: Math.PI, seated: true })
  const oito = subject('queen-oito', [-1.2, 0, 0.58], { heading: 1.07 })
  const letter = envelope(true)
  scene.add(kurapika.root, oito.root, letter)
  lit(scene, 0xffdcac, { at: [-0.68, 2.65, 0.37], power: 17 })
  lit(scene, 0xadbfe9, { at: [1.12, 2.81, 1.63], power: 8 })
  return { scene, kurapika, oito, letter }
}
