import * as T from 'three'

export type CueFrame = {
  progress: number
  lift: number
  action: number
  left: T.Vector3
  right: T.Vector3
  head: T.Vector3
  center: T.Vector3
}

export type EffectStage = {
  group: T.Group
  colour: number
  version: number
  character: string
}

export type EffectBuilder = (stage: EffectStage) => (frame: CueFrame) => void

export function windowBetween(value: number, start: number, end: number) {
  return T.MathUtils.clamp((value - start) / (end - start), 0, 1)
}

export function paint(color: number, opacity = 1) {
  return new T.MeshBasicMaterial({
    color,
    opacity,
    transparent: opacity < 1,
    depthWrite: opacity === 1,
  })
}

export function solid(parent: T.Object3D, geometry: T.BufferGeometry, material: T.Material) {
  const mesh = new T.Mesh(geometry, material)
  parent.add(mesh)
  return mesh
}

export function orb(parent: T.Object3D, size: number, material: T.Material) {
  return solid(parent, new T.SphereGeometry(size, 16, 10), material)
}

export function ring(parent: T.Object3D, size: number, material: T.Material) {
  return solid(parent, new T.TorusGeometry(size, 0.012, 6, 32), material)
}

export function block(
  parent: T.Object3D,
  dimensions: readonly [number, number, number],
  material: T.Material,
) {
  return solid(parent, new T.BoxGeometry(...dimensions), material)
}

const up = new T.Vector3(0, 1, 0)

export function beam(parent: T.Object3D, radius: number, material: T.Material) {
  const mesh = solid(parent, new T.CylinderGeometry(radius, radius, 1, 8), material)
  const direction = new T.Vector3()
  return (from: T.Vector3, to: T.Vector3) => {
    direction.subVectors(to, from)
    mesh.position.copy(from).addScaledVector(direction, 0.5)
    mesh.scale.y = Math.max(direction.length(), 0.001)
    mesh.quaternion.setFromUnitVectors(up, direction.normalize())
  }
}

export function word(parent: T.Object3D, message: string, colour: number) {
  const board = document.createElement('canvas')
  board.width = 256
  board.height = 96
  const ctx = board.getContext('2d')
  if (ctx) {
    ctx.fillStyle = '#172423'
    ctx.fillRect(10, 8, 236, 80)
    ctx.font = 'bold 53px monospace'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#' + colour.toString(16).padStart(6, '0')
    ctx.fillText(message, 128, 48, 210)
  }
  const texture = new T.CanvasTexture(board)
  texture.colorSpace = T.SRGBColorSpace
  const material = new T.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false })
  const label = solid(parent, new T.PlaneGeometry(0.56, 0.21), material)
  return label
}
