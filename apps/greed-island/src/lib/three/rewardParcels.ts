import * as THREE from 'three'
import { part } from './cardMesh'

function platform(root: THREE.Group, color: number) {
  part(root, new THREE.CylinderGeometry(1.16, 1.05, 0.22, 8), {
    at: [0, 0.11, 0],
    color,
  }).rotation.y = Math.PI / 8
}

function forestTree(root: THREE.Group, at: [number, number], height: number) {
  const [x, z] = at
  part(root, new THREE.CylinderGeometry(0.038, 0.07, height * 0.82, 6), {
    at: [x, 0.22 + height * 0.41, z],
    color: 0x7b5037,
  })
  part(root, new THREE.ConeGeometry(height * 0.34, height * 0.65, 7), {
    at: [x, 0.22 + height * 0.71, z],
    color: 0x275f42,
  })
  part(root, new THREE.ConeGeometry(height * 0.26, height * 0.59, 7), {
    at: [x, 0.22 + height * 0.98, z],
    color: 0x53954d,
  })
}

function forest(root: THREE.Group) {
  platform(root, 0x4c7240)
  const path = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.36, 0, 0.98),
    new THREE.Vector3(0.19, 0, 0.55),
    new THREE.Vector3(-0.2, 0, 0.19),
    new THREE.Vector3(-0.13, 0, -0.57),
  ])
  part(root, new THREE.TubeGeometry(path, 20, 0.099, 8), {
    at: [0, 0.22, 0],
    color: 0xbcaa71,
  }).scale.y = 0.12
  forestTree(root, [-0.56, 0.43], 0.68)
  forestTree(root, [-0.72, 0.03], 0.82)
  forestTree(root, [-0.47, -0.54], 1)
  forestTree(root, [0.09, -0.7], 0.84)
  forestTree(root, [0.55, -0.45], 0.77)
  forestTree(root, [0.66, 0.17], 0.63)
}

function coast(root: THREE.Group) {
  platform(root, 0x298f9e)
  const beach = new THREE.Shape()
  beach.moveTo(-1.04, -0.19)
  beach.lineTo(-0.44, -0.97)
  beach.lineTo(0.45, -0.99)
  beach.lineTo(1, -0.43)
  beach.quadraticCurveTo(0.64, -0.2, 0.18, -0.1)
  beach.quadraticCurveTo(-0.55, 0.08, -0.92, 0.45)
  beach.closePath()
  part(root, new THREE.ShapeGeometry(beach), {
    at: [0, 0.232, 0],
    color: 0xe7be82,
  }).rotation.x = -Math.PI / 2
  for (const [x, y, z] of [
    [-0.64, 0.38, 0.38],
    [0.66, 0.38, 0.55],
    [0.48, 0.58, 0.75],
  ]) {
    part(root, new THREE.DodecahedronGeometry(0.28), {
      at: [x, y, z],
      color: 0x6a807c,
    }).scale.set(1, 1.35, 0.85)
  }
  for (const [x, z] of [
    [-0.58, -0.08],
    [-0.28, -0.35],
    [0.44, -0.5],
    [0.68, -0.28],
  ]) {
    part(root, new THREE.SphereGeometry(0.14, 12, 8), {
      at: [x, 0.23, z],
      color: 0xc3eeea,
    }).scale.set(1.25, 0.065, 0.16)
  }
}

export function makeRewardParcel(id: string) {
  const root = new THREE.Group()
  if (id === '001') forest(root)
  else coast(root)
  return root
}
