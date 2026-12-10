import * as THREE from 'three'

export const cardGold = 0xe7be68

export function part(
  root: THREE.Object3D,
  geometry: THREE.BufferGeometry,
  { color, at, glow = false }: { color: number; at: [number, number, number]; glow?: boolean },
) {
  const mesh = new THREE.Mesh(
    geometry,
    glow
      ? new THREE.MeshBasicMaterial({ color })
      : new THREE.MeshStandardMaterial({
          color,
          roughness: 0.62,
          metalness: color === cardGold ? 0.46 : 0.04,
        }),
  )
  mesh.position.set(...at)
  mesh.castShadow = !glow
  mesh.receiveShadow = !glow
  root.add(mesh)
  return mesh
}
