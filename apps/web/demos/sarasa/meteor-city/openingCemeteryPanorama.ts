import * as THREE from 'three'
import { BanquetDetailBuilder } from '../../../src/lib/tour/banquetDetailBuilder'
import { buildCemetery } from '../../../src/lib/scenery/meteor-city/cemetery'
import { buildChurch } from '../../../src/lib/scenery/meteor-city/church'
import { box, overcast } from './openingSet'

export const graveCut = 117.15
export const councilReveal = 127.25

const { lerp, smoothstep } = THREE.MathUtils

function foregroundCrosses() {
  const crosses = new BanquetDetailBuilder(THREE)
  const plots = [
    { x: -1.98, z: 10.37, height: 1.03, yaw: -0.07 },
    { x: 2.2, z: 10.4, height: 0.81, yaw: 0.12 },
    { x: -6.33, z: 7.12, height: 0.56, yaw: 0.05 },
    { x: 4.65, z: 7.22, height: 0.69, yaw: -0.09 },
    { x: -1.78, z: 6.09, height: 0.57, yaw: 0.03 },
  ]
  for (const { x, z, height, yaw } of plots) {
    const colour = 0xa39a83
    crosses.box([height * 0.19, height, 0.12], {
      at: [x, height / 2 - 0.008, z],
      rotation: [0, yaw, -yaw * 0.41],
      colour,
    })
    crosses.box([height * 0.56, height * 0.17, 0.12], {
      at: [x + 0.005, height * 0.69, z],
      rotation: [0, yaw, -yaw * 0.41],
      colour,
    })
    crosses.box([height * 0.58, 0.1, 0.27], {
      at: [x, 0.02, z],
      rotation: [0, yaw, 0],
      colour: 0x7d7868,
    })
  }
  return crosses.finish('small-foreground-grave-crosses')
}

function woodedVerge() {
  const into = new BanquetDetailBuilder(THREE)
  const colours = [0x6d7755, 0x606d4c, 0x74805b, 0x838361]
  for (let index = 0; index < 106; index++) {
    const side = index % 2 ? 1 : -1
    const radius = 0.47 + ((index * 17) % 29) / 24
    const x = side * (8.5 + ((index * 71) % 173) / 13)
    const z = 5.2 - ((index * 83) % 401) / 9
    into.add(new THREE.IcosahedronGeometry(radius, 1).scale(1.48, 0.73, 1.09), {
      at: [x, radius * 0.44, z],
      colour: colours[index % colours.length],
    })
  }
  return into.finish('cemetery-wooded-verge')
}

export function prepareCemeteryPanorama() {
  const scene = new THREE.Scene()
  scene.fog = new THREE.FogExp2(0xc9c5b0, 0.016)
  const church = buildChurch()
  church.position.set(1.63, -0.02, -39.6)
  church.scale.setScalar(0.82)
  const cemetery = buildCemetery()
  const turf = box([152, 0.42, 156], [0, -0.43, -30], 0x767a58)
  const light = new THREE.DirectionalLight(0xffe6c1, 1.36)
  const fill = new THREE.HemisphereLight(0xe4e8d9, 0x69604a, 1.6)
  light.position.set(-11, 17, 13)
  scene.add(overcast(), turf, church, cemetery, foregroundCrosses(), woodedVerge(), light, fill)
  return scene
}

export function cemeteryPanoramaCamera(camera: THREE.PerspectiveCamera, t: number) {
  const drift = smoothstep(t, graveCut, councilReveal)
  camera.position.set(lerp(-0.2, 1.05, drift), 1.75 + 0.24 * drift, lerp(14.85, 13.7, drift))
  camera.lookAt(lerp(0.75, 0.41, drift), 2.86 + 0.38 * drift, -31.4)
  return lerp(25, 27, drift)
}

export function warningExteriorCamera(camera: THREE.PerspectiveCamera, t: number) {
  const drift = smoothstep(t, 113.29, graveCut)
  camera.position.set(4.44 - 0.86 * drift, 3.87 + 0.54 * drift, 12.31 + 0.23 * drift)
  camera.lookAt(-0.63 + 0.23 * drift, 5.61 + 0.82 * drift, -15.36)
  return lerp(27, 28, drift)
}
