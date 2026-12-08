import * as THREE from 'three'
import { arc } from './passage'
import { ease, type Performer } from './cast'
import type { cabinAtSea } from './escapeThreat'
import { v } from './escapeCamera'

type Cabin = ReturnType<typeof cabinAtSea>

function blueSkin(who: Performer) {
  const tint = new THREE.Color(0x91add6)
  const colours: { target: THREE.Color; normal: THREE.Color; cold: THREE.Color }[] = []
  who.root.traverse((item) => {
    if (!(item instanceof THREE.Mesh && item.material instanceof THREE.MeshBasicMaterial)) return
    const material = item.material.clone()
    item.material = material
    const normal = material.color.clone()
    const lightness = normal.getHSL({ h: 0, s: 0, l: 0 }).l
    if (lightness < 0.07) return
    const cold = normal.clone()
    cold.lerp(new THREE.Color().setScalar(lightness), 0.38).multiply(tint).multiplyScalar(0.92)
    colours.push({ target: material.color, normal, cold })
  })
  return (amount: number) =>
    colours.forEach(({ target, normal, cold }) => target.copy(normal).lerp(cold, amount))
}

export function horrorLighting({
  cabin,
  twins,
  reflection,
}: Pick<Cabin, 'cabin' | 'twins' | 'reflection'>) {
  const bodies = Object.values(twins).map(blueSkin)
  const { fill, pendant, dock } = cabin.lights
  const edge = new THREE.SpotLight(0xa8c9ef, 0, 5, 0.69, 0.8, 1.54)
  edge.position.set(-1.82, 1.78, -2.03)
  edge.target.position.set(0.31, 1.09, -1.55)
  cabin.scene.add(edge, edge.target)
  const originalFill = fill.color.clone()
  const originalPendant = pendant.color.clone()
  const cold = new THREE.Color(0x9dbee8)
  const tungsten = new THREE.Color(0xfbb374)
  return (t: number) => {
    const strain = ease(9.55, 10.22, t)
    const passage = ease(17.45, 19.75, t)
    const decks = 0.8 + 0.13 * Math.sin(2.64 * t) + 0.05 * Math.sin(6.67 * t)
    fill.color.copy(originalFill).lerp(cold, strain)
    fill.intensity = 0.87 - 0.57 * strain
    pendant.color.copy(originalPendant).lerp(cold, strain)
    pendant.intensity = THREE.MathUtils.lerp(8.87, decks * 2.45, strain)
    dock.intensity = THREE.MathUtils.lerp(4.86, 0.65 + 0.48 * decks, strain)
    edge.intensity = (8.4 + 3 * arc(t, [10, 11.05, 12.55, 14.3])) * strain
    reflection.color.copy(tungsten)
    reflection.intensity = 2.2 * passage
    bodies.forEach((body) => body(strain * (0.87 - 0.17 * passage)))
  }
}

export function roughWaterCamera(
  camera: THREE.PerspectiveCamera,
  motion: { time: number; amount: number },
) {
  const { time, amount } = motion
  const pitch = Math.sin(12.8 * time) * 0.005 + Math.sin(4.7 * time + 2) * 0.012
  const yaw = Math.sin(8.9 * time + 0.2) * 0.005 + Math.cos(3.3 * time) * 0.012
  const roll = Math.sin(6.28 * time) * 0.008 + Math.sin(2.52 * time) * 0.019
  camera.rotateX(pitch * amount)
  camera.rotateY(yaw * amount)
  camera.rotateZ(roll * amount)
}

export function firstHandFrame(t: number, camera: THREE.PerspectiveCamera) {
  const recoils = ease(10.23, 11.78, t)
  camera.position.set(-0.26 + 0.11 * recoils, 1.47 - 0.09 * recoils, -1.78 + 0.06 * recoils)
  camera.lookAt(-1.43 + 0.35 * recoils, 1.37 + 0.07 * recoils, -2.19 + 0.1 * recoils)
  camera.fov = 40
}

export function frightFrame(t: number, camera: THREE.PerspectiveCamera, { twins }: Cabin) {
  const { kacho, fugetsu } = twins
  const turn = ease(12.62, 14.87, t)
  const aim = kacho.head
    .getWorldPosition(v())
    .lerp(fugetsu.head.getWorldPosition(v()), 0.33 + 0.12 * turn)
  camera.position.set(-0.16 + 0.45 * turn, 1.29 + 0.18 * turn, -0.44 + 0.06 * turn)
  camera.lookAt(aim.add(v(0, -0.13, 0)))
  camera.fov = 43 + 7 * turn
}
