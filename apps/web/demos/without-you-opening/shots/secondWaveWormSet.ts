import * as THREE from 'three'
import { performer } from '../cast'
import { v } from '../escapeCamera'
import { bedroom } from '../quarters'
import { bareFeet } from '../worm'

export function bedroomAtNight() {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x171722)
  const room = bedroom()
  const bedside = new THREE.PointLight(0xf3c18e, 8.4, 7.4, 1.65)
  bedside.position.set(-4.6, 2.33, 7.48)
  const window = new THREE.PointLight(0x87a4cf, 8.9, 7.7, 1.72)
  window.position.set(-2.52, 2.89, 9.02)
  scene.add(room, bedside, window, new THREE.HemisphereLight(0xbab7c0, 0x4d516a, 0.74))
  return { scene, room, bedside, window }
}

export function fugetsuNight(pose: 'kneeling' | 'lying' | 'idle' = 'kneeling') {
  const who = performer({
    id: 'prince-fugetsu',
    position: [0, 0, 0],
    heading: Math.PI,
    royalCostume: 'fugetsu-night',
    pose: pose === 'lying' ? 'idle' : pose,
  })
  bareFeet(who)
  return who
}

export function curtain() {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1.38, 1.72, 48, 14),
    new THREE.MeshLambertMaterial({
      color: 0x797057,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.67,
      depthWrite: false,
    }),
  )
  const points = mesh.geometry.getAttribute('position')
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i)
    const y = points.getY(i)
    points.setZ(i, (0.039 + 0.023 * (1 - y)) * Math.sin(x * 31 + 0.1 * y))
  }
  mesh.geometry.computeVertexNormals()
  const braid = new THREE.CatmullRomCurve3(
    Array.from({ length: 18 }, (_, i) => {
      const x = 0.182
      const y = -0.84 + (i / 17) * 1.68
      return v(x, y, (0.039 + 0.023 * (1 - y)) * Math.sin(x * 31 + 0.1 * y) - 0.004)
    }),
  )
  mesh.add(
    new THREE.Mesh(
      new THREE.TubeGeometry(braid, 26, 0.008, 7, false),
      new THREE.MeshLambertMaterial({ color: 0x8e7b52 }),
    ),
  )
  mesh.position.copy(v(-8.41, 1.34, 7.42))
  mesh.rotation.y = Math.PI / 2
  mesh.renderOrder = 3
  return mesh
}
