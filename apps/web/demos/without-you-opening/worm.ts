import * as THREE from 'three'
import { ease, performer } from './cast'
import { bedroom } from './quarters'
import { DOOR_X, DOOR_Z, bedroomPhone, magicalDoor } from './wormSet'
import { bareFeet, wormMotion } from './wormMotion'

export { bareFeet } from './wormMotion'

function aim(t: number, camera: THREE.PerspectiveCamera, who: ReturnType<typeof performer>) {
  const head = who.head.getWorldPosition(new THREE.Vector3())
  if (t < 3) {
    camera.position.set(-5.04, 1.61, 8.61)
    camera.lookAt(head.x - 0.035, head.y - 0.07, head.z - 0.11)
    camera.fov = 31
  } else if (t < 7) {
    camera.position.set(-3.55, 1.74, 7.63)
    camera.lookAt(-5.88, 1.02, 7.92)
    camera.fov = 52
  } else if (t < 11) {
    camera.position.set(-7.92, 0.86, 6.86)
    camera.lookAt(DOOR_X, 0.58, DOOR_Z)
    camera.fov = 55
  } else if (t < 15) {
    camera.position.set(-5.96, 0.95, 5.92)
    camera.lookAt(head.x + 0.015, head.y - 0.13, head.z)
    camera.fov = 41
  } else {
    const lowers = ease(17.5, 18.65, t)
    camera.position.set(-8.47, 1.01 - 0.09 * lowers, 6.65)
    camera.lookAt(DOOR_X - 0.11, 1.00 - 0.29 * lowers, DOOR_Z + 0.41)
    camera.fov = 65 - 7 * lowers
  }
  camera.updateProjectionMatrix()
}

export function worm(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x181622)
  const room = bedroom()
  const portal = magicalDoor(room)
  const phone = bedroomPhone(renderer)
  const fugetsu = performer({
    id: 'prince-fugetsu',
    position: [-5.89, 0, 7.65],
    heading: Math.PI,
    royalCostume: 'fugetsu-night',
  })
  const nightwear = new Map<THREE.MeshBasicMaterial, THREE.MeshBasicMaterial>()
  fugetsu.root.traverse((part) => {
    if (!(part instanceof THREE.Mesh && part.material instanceof THREE.MeshBasicMaterial)) return
    const fabric = part.material
    if (fabric.color.getHex() !== 0xc6cad8) return
    if (!nightwear.has(fabric)) {
      const matched = fabric.clone()
      matched.color.setHex(0x899fca)
      nightwear.set(fabric, matched)
    }
    part.material = nightwear.get(fabric)!
  })
  bareFeet(fugetsu)
  const ambient = new THREE.HemisphereLight(0xe1dfd3, 0x596277, 0.77)
  const bedLamp = new THREE.PointLight(0xffdfbb, 8.1, 10, 1.65)
  const fill = new THREE.PointLight(0xb5c9e3, 11.5, 8, 1.63)
  const passage = new THREE.PointLight(0xc7a4b7, 0, 3, 2)
  bedLamp.position.set(-4.46, 2.76, 7.23)
  fill.position.set(-2.76, 2.18, 9.28)
  passage.position.set(DOOR_X, 0.6, DOOR_Z - 0.64)
  scene.add(room, portal.door, phone, fugetsu.root, ambient, bedLamp, fill, passage)
  return (t: number) => {
    wormMotion(t, { fugetsu, phone, handle: portal.handle, leaf: portal.leaf })
    portal.door.visible = t >= 7
    passage.intensity = t < 15.7 ? 0 : 0.69
    aim(t, camera, fugetsu)
    renderer.render(scene, camera)
  }
}
