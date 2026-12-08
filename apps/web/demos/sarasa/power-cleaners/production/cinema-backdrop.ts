import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export function groupSky(color: number) {
  const bg = document.createElement('canvas')
  bg.width = 512
  bg.height = 288
  const p = bg.getContext('2d')!
  const base = new T.Color(color)
  const tint = (value: number, amount: number) =>
    base.clone().lerp(new T.Color(value), amount).getStyle(T.SRGBColorSpace)
  const gradient = p.createLinearGradient(0, 0, 0, bg.height)
  gradient.addColorStop(0, tint(0x10213e, 0.3))
  gradient.addColorStop(0.52, tint(0xe5a18e, 0.27))
  gradient.addColorStop(1, tint(0xd5a38c, 0.38))
  p.fillStyle = gradient
  p.fillRect(0, 0, bg.width, bg.height)
  const canvasTexture = new T.CanvasTexture(bg)
  canvasTexture.colorSpace = T.SRGBColorSpace
  return canvasTexture
}

export function fuseBackdrop(scene: T.Scene) {
  const districts: T.Object3D[] = []
  scene.traverse((node) => {
    if (node.name === 'quartier-industriel-en-gradins') districts.push(node)
  })
  for (const district of districts) {
    const bins = new Map<T.Material, T.Mesh[]>()
    const frame = new T.Matrix4().copy(district.matrixWorld).invert()
    district.traverse((node) => {
      if (
        !(node instanceof T.Mesh) ||
        Array.isArray(node.material) ||
        node.material.transparent ||
        !node.visible
      )
        return
      const meshes = bins.get(node.material) ?? []
      meshes.push(node)
      bins.set(node.material, meshes)
    })
    for (const [material, meshes] of bins) {
      if (meshes.length < 2) continue
      const buffers = meshes.map((node) => {
        const local = node.geometry.index ? node.geometry.toNonIndexed() : node.geometry.clone()
        local.applyMatrix4(new T.Matrix4().multiplyMatrices(frame, node.matrixWorld))
        return local
      })
      const geometry = mergeGeometries(buffers)
      buffers.forEach((buffer) => buffer.dispose())
      if (!geometry) continue
      geometry.computeBoundingSphere()
      const shell = new T.Mesh(geometry, material)
      shell.name = 'arriere-plan-assemble'
      district.add(shell)
      meshes.forEach((node) => node.removeFromParent())
    }
  }
}

export function disposeScene(scene: T.Scene) {
  const textures = new Set<T.Texture>()
  const geometries = new Set<T.BufferGeometry>()
  const materials = new Set<T.Material>()
  scene.traverse((part) => {
    if (part instanceof T.Mesh || part instanceof T.Line) geometries.add(part.geometry)
    if (!(part instanceof T.Mesh || part instanceof T.Line || part instanceof T.Sprite)) return
    for (const material of Array.isArray(part.material) ? part.material : [part.material])
      materials.add(material)
  })
  if (scene.background instanceof T.Texture) textures.add(scene.background)
  materials.forEach((material) => {
    if ('map' in material && material.map instanceof T.Texture) textures.add(material.map)
    material.dispose()
  })
  geometries.forEach((geo) => geo.dispose())
  textures.forEach((texture) => texture.dispose())
}
