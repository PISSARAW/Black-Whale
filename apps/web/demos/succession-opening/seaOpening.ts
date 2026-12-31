import * as T from 'three'
import { escapeAtSeaStage } from '../without-you-opening/escapeAtSea'
import { traverseeHull } from '$lib/voyage/traverseeHull'
import { cameraTrack, stage } from './stage'
import type { Point } from '../../src/lib/scenery/princes/shots'

function spray(scene: T.Scene) {
  const foam = new T.InstancedMesh(
    new T.IcosahedronGeometry(1, 0),
    new T.MeshBasicMaterial({
      color: 0x92a6bd,
      transparent: true,
      opacity: 0.59,
      depthWrite: false,
    }),
    172,
  )
  foam.frustumCulled = false
  scene.add(foam)
  const drop = new T.Object3D()
  return (seconds: number, bow: number) => {
    for (let index = 0; index < foam.count; index++) {
      const rate = 0.66 + ((index * 19) % 17) / 43
      const time = (seconds * rate + ((index * 71) % 193) / 193) % 1
      const spread = ((index * 89) % 181) / 181
      const x = -70 + 27 * spread + 10 * time
      const side = 30.5 * Math.sqrt(1 - (x / 74.4) ** 2)
      const burst = Math.sin(time * Math.PI)
      const crest = burst * (0.3 + spread * 1.9)
      drop.position.set(x + bow, 0.19 + crest, side + 0.24 + time * (0.4 + spread * 4))
      drop.scale.set((0.07 + spread * 0.26) * burst, 0.09 * burst, 0.17 * burst)
      drop.updateMatrix()
      foam.setMatrixAt(index, drop.matrix)
    }
    foam.instanceMatrix.needsUpdate = true
  }
}

function shellPoint(shell: T.BufferGeometry, u: number, v: number) {
  const pos = shell.getAttribute('position')
  const tex = shell.getAttribute('uv')
  const stride = 201
  const rows = pos.count / stride - 1
  let row = 0
  while (row < rows - 1 && tex.getY((row + 1) * stride) < v) row++
  const y0 = tex.getY(row * stride),
    y1 = tex.getY((row + 1) * stride)
  const fraction = (v - y0) / (y1 - y0)
  const sample = u * (stride - 1)
  const col = Math.floor(sample)
  const point = (line: number) => {
    const index = line * stride + col
    return new T.Vector3()
      .fromBufferAttribute(pos, index)
      .lerp(new T.Vector3().fromBufferAttribute(pos, index + 1), sample - col)
  }
  return point(row).lerp(point(row + 1), fraction)
}

function hullMark(hull: T.Group) {
  const shell = hull.children[0] as T.Mesh<T.BufferGeometry>
  const marks = Array.from({ length: 4 }, (_, i) => {
    const angle = (i * Math.PI) / 2
    return shellPoint(
      shell.geometry,
      (1233 + 38 * Math.cos(angle)) / 2048,
      1 - (399 + 46 * Math.sin(angle)) / 1024,
    )
  })
  const center = shellPoint(shell.geometry, 1233 / 2048, 1 - 399 / 1024)
  return { marks, center }
}

function frameMark(hull: T.Group, marks: T.Vector3[], center: T.Vector3) {
  const horizontal = marks[0].clone().sub(marks[2]).multiply(hull.scale)
  const vertical = marks[3].clone().sub(marks[1]).multiply(hull.scale)
  const axis = horizontal.clone().normalize()
  vertical.addScaledVector(axis, -vertical.dot(axis)).normalize()
  const normal = axis.clone().cross(vertical).normalize()
  const direction = normal.multiplyScalar(0.47).addScaledVector(vertical, Math.sqrt(1 - 0.47 ** 2))
  const depth = (horizontal.length() * (480 / (2 * Math.tan((14 * Math.PI) / 180)))) / 384
  const screenUp = direction.clone().cross(axis).normalize()
  const eye = direction.multiplyScalar(depth).divide(hull.scale).add(center)
  return { eye, screenUp }
}

function hullRimVisibility(hull: T.Group) {
  const shell = hull.children[0] as T.Mesh<T.BufferGeometry, T.MeshPhysicalMaterial>
  const original = shell.material.map!
  const source = original.image as HTMLCanvasElement
  const clean = new OffscreenCanvas(source.width, source.height)
  const paint = clean.getContext('2d')!
  paint.drawImage(source, 0, 0)
  // Reuse unmarked steel at the same height to retain the grain and panel shading.
  paint.drawImage(source, 1285, 343, 92, 112, 1187, 343, 92, 112)
  const unmarked = new T.CanvasTexture(clean)
  unmarked.colorSpace = original.colorSpace
  unmarked.anisotropy = original.anisotropy
  return (visible: boolean) => {
    shell.material.map = visible ? original : unmarked
  }
}

// C001 — keep the last six frames locked to the original match cut.
const anime = new URLSearchParams(location.search).has('anime')
const keys = [
  [0, 0, 0.12],
  [15, 0.025, 0.32],
  [43, 0.23, 1.36],
  [72, 0.64, 1.52],
  [94, 0.876, 0.66],
  [114, 114 / 119, 1],
] as const

function cameraTiming(progress: number) {
  const frame = progress * 119
  const i = keys.findIndex(([f]) => f > frame)
  if (i <= 0) return progress
  const [a, x, u] = keys[i - 1]
  const [b, y, v] = keys[i]
  const t = (frame - a) / (b - a)
  return x + (y - x) * t * t * (3 - 2 * t) + ((b - a) / 119) * t * (1 - t) * (u * (1 - t) - v * t)
}

export function exterior() {
  const sea = escapeAtSeaStage(false)
  sea.boat.visible = false
  sea.water.wakeStrength.value = 0
  const hull = traverseeHull()
  hull.scale.x = 1.33
  sea.scene.add(hull)
  const waterSpray = spray(sea.scene)
  const shell = hull.children[0] as T.Mesh<T.BufferGeometry, T.MeshPhysicalMaterial>
  shell.material.roughness = 0.53
  const sockets = new T.MeshStandardMaterial({ color: 0x75624b, roughness: 0.54, metalness: 0.5 })
  const lit = new T.MeshBasicMaterial({ color: 0xd7ae78 })
  const dim = new T.MeshBasicMaterial({ color: 0x58717d })
  const bezelShape = new T.CircleGeometry(0.52, 18)
  const windowShape = new T.CircleGeometry(0.36, 18)
  for (const center of [815, 1233]) {
    for (const [i, offset] of [-151, -120, -89, 89, 120, 151].entries()) {
      const u = (center + offset) / 2048
      const v = 1 - 355 / 1024
      const surface = shellPoint(shell.geometry, u, v)
      const along = shellPoint(shell.geometry, u + 0.005, v).sub(surface)
      const up = shellPoint(shell.geometry, u, v + 0.005).sub(surface)
      const normal = along.cross(up).normalize()
      if (normal.z * surface.z < 0) normal.negate()
      const bezel = new T.Mesh(bezelShape, sockets)
      const window = new T.Mesh(windowShape, i % 3 === 1 ? dim : lit)
      bezel.position.copy(surface).addScaledVector(normal, 0.047)
      window.position.z = 0.022
      bezel.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), normal)
      bezel.add(window)
      hull.add(bezel)
    }
  }
  const moonlight = new T.DirectionalLight(0x9abbee, 1.32)
  moonlight.position.set(-73, 81, 52)
  sea.scene.add(moonlight)
  const { marks, center } = hullMark(hull)
  const [x, y, z] = center.toArray()
  const { eye, screenUp } = frameMark(hull, marks, center)
  const path = cameraTrack(
    [
      [117, 5.2, 126],
      [93, 7.3, 104],
      [37, 13.9, 69],
      [-10, 18, 51],
      [x - 8, y + 5.9, z + 21],
      eye.toArray(),
    ],
    [
      [24, 14, 0],
      [6, 18, 1],
      [-12, 20, 7],
      [x + 2, y, 13],
      [x, y, z],
      [x, y, z],
    ],
  )
  const camera: Point = [117, 5.2, 126]
  return stage(
    sea.scene,
    {
      camera,
      target: [24, 14, 0],
      lens: 28,
      track(progress) {
        if (anime) progress = cameraTiming(progress)
        const travel = progress - 0.06 * Math.sin(Math.PI * progress)
        const pose = path(travel)
        const bank = T.MathUtils.smoothstep(progress, 0.64, 0.99)
        pose.up = new T.Vector3(0, 1, 0)
          .lerp(screenUp.clone().applyQuaternion(hull.quaternion), bank)
          .normalize()
        hull.localToWorld(pose.at)
        hull.localToWorld(pose.aim)
        sea.skyDome.position.copy(pose.at)
        return pose
      },
      contour: () => marks.map((point) => hull.localToWorld(point.clone())),
      rimVisible: hullRimVisibility(hull),
    },
    (seconds) => {
      const time = seconds + 2.8
      const travel = 5.2 - seconds * 1.6
      hull.position.set(travel, Math.sin(time * 1.62) * 0.63, 0)
      hull.rotation.x = Math.sin(time * 1.21) * 0.032
      hull.rotation.y = Math.sin(time * 0.59) * 0.015
      hull.rotation.z = Math.sin(time * 1.42) * 0.02
      sea.water.clock.value = time
      const exposure = anime ? Math.floor(Math.round(seconds * 24) / 2) / 12 + 2.8 : time
      waterSpray(exposure, travel)
    },
  )
}
