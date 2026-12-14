import * as THREE from 'three'
import type { IslandWeather } from '../islandWeather'
import { seededRandom } from './terrainSurface'

const span = 23
const height = 13

function snowMaterial() {
  const material = new THREE.PointsMaterial({
    color: '#edf5ff',
    size: 0.079,
    transparent: true,
    depthWrite: false,
  })
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <alphatest_fragment>',
      'diffuseColor.a *= 1.0 - smoothstep(0.20, 0.5, length(gl_PointCoord - 0.5));',
    )
  }
  return material
}

function precipitation(scene: THREE.Scene, snow: boolean) {
  const count = snow ? 430 : 550
  const random = seededRandom(snow ? 815 : 309)
  const seeds = Array.from({ length: count }, () => ({
    x: random() * span,
    y: random() * height,
    z: random() * span,
    speed: snow ? 0.95 + random() * 1.55 : 11 + random() * 5,
  }))
  const positions = new THREE.BufferAttribute(new Float32Array(count * (snow ? 3 : 6)), 3)
  positions.setUsage(THREE.DynamicDrawUsage)
  const geometry = new THREE.BufferGeometry().setAttribute('position', positions)
  const material = snow
    ? snowMaterial()
    : new THREE.LineBasicMaterial({ color: '#b8d5eb', transparent: true, depthWrite: false })
  const particles =
    material instanceof THREE.PointsMaterial
      ? new THREE.Points(geometry, material)
      : new THREE.LineSegments(geometry, material)
  particles.name = snow ? 'Neige' : 'Pluie'
  particles.frustumCulled = false
  scene.add(particles)
  const wrap = THREE.MathUtils.euclideanModulo

  return (time: number, focus: THREE.Vector3, strength: number) => {
    particles.visible = strength > 0.008
    if (!particles.visible) return
    material.opacity = strength * (snow ? 0.86 : 0.44)
    const active = Math.floor(count * (0.24 + strength * 0.76))
    geometry.setDrawRange(0, active * (snow ? 1 : 2))
    for (let index = 0; index < active; index++) {
      const seed = seeds[index]
      const sway = snow ? Math.sin(time * 1.5 + seed.z) * 0.47 : 0
      const x =
        focus.x + wrap(seed.x + time * (snow ? 0.92 : 2.5) + sway - focus.x, span) - span / 2
      const y = focus.y + wrap(seed.y - time * seed.speed - focus.y, height) - 2
      const z = focus.z + wrap(seed.z + sway - focus.z, span) - span / 2
      if (snow) positions.setXYZ(index, x, y, z)
      else {
        positions.setXYZ(index * 2, x, y, z)
        positions.setXYZ(index * 2 + 1, x - 0.09, y + 0.48, z)
      }
    }
    positions.needsUpdate = true
  }
}

export function makeIslandPrecipitation(scene: THREE.Scene) {
  const rain = precipitation(scene, false)
  const snow = precipitation(scene, true)
  return (time: number, focus: THREE.Vector3, weather: IslandWeather) => {
    rain(time, focus, weather.rain)
    snow(time, focus, weather.snow)
  }
}
