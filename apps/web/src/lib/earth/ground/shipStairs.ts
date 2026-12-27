import * as T from 'three'

// One metre of level floor at either end keeps the eye horizontal at the seam.
export function stairProfile(rise: number) {
  const count = Math.max(1, Math.ceil(Math.abs(rise) / 0.18))
  const flights = Math.max(1, Math.ceil(count / 14))
  const runs: { start: number; end: number; steps: number; base: number; top: number }[] = []
  let length = 1.4
  for (let i = 0; i < flights; i++) {
    const first = Math.round((i * count) / flights)
    const last = Math.round(((i + 1) * count) / flights)
    const end = length + (last - first) * 0.31
    runs.push({
      start: length,
      end,
      steps: last - first,
      base: (rise * first) / count,
      top: (rise * last) / count,
    })
    length = end + 1.4
  }
  function height(d: number) {
    for (const r of runs) {
      if (d <= r.start) return r.base
      if (d < r.end) return T.MathUtils.lerp(r.base, r.top, (d - r.start) / (r.end - r.start))
    }
    return rise
  }
  return { runs, length, height, rise }
}
type Triple = [number, number, number]
type Box = (color: number, size: Triple, at: [...Triple, number?]) => void
function fittings(box: Box, run: ReturnType<typeof stairProfile>['runs'][number]) {
  const { start, end, base, top, steps } = run
  const dy = (top - base) / steps
  for (let i = 0; i < steps; i++) {
    const y = base + (i + 0.5) * dy
    const z = start + (i + 0.5) * 0.31
    box(0x536673, [2.52, 0.22, 0.314], [0, y - 0.11, z])
    box(0xe4b65d, [2.5, 0.016, 0.047], [0, y + 0.006, z - Math.sign(dy) * 0.125])
  }
  const mid = (base + top) / 2,
    z = (start + end) / 2
  const tilt = -Math.atan2(top - base, end - start)
  const span = Math.hypot(top - base, end - start)
  for (const side of [-1, 1]) {
    box(
      0x334a60,
      [0.12, 3.8 + Math.abs(top - base), end - start + 0.04],
      [1.3 * side, mid + 1.4, z],
    )
    box(0xd0a457, [0.085, 0.08, span], [side * 1.1, mid + 0.95, z, tilt])
    for (let i = 0; i <= steps; i += 3)
      box(0x94a2aa, [0.045, 1, 0.045], [side * 1.1, base + i * dy + 0.45, start + 0.31 * i])
  }
  box(0x263646, [2.72, 0.15, span + 0.2], [0, mid + 3, z, tilt])
  box(0xffedc4, [0.24, 0.06, span * 0.68], [0, mid + 2.9, z, tilt])
}
function landing(box: Box, z: number, y: number) {
  box(0x435769, [2.6, 0.18, 1.42], [0, y - 0.09, z])
  box(0x253a4a, [2.7, 0.15, 1.6], [0, y + 3, z])
  for (const side of [-1, 1]) {
    box(0x597282, [0.12, 3.7, 1.55], [1.3 * side, y + 1.45, z])
    box(0xd0a457, [0.085, 0.08, 1.45], [side * 1.1, y + 0.95, z])
    box(0x203446, [0.17, 3, 0.13], [side * 1.22, y + 1.5, z])
    box(0xffe6a3, [0.04, 0.65, 0.1], [side * 1.12, y + 1.95, z])
  }
}
export function stairMesh(profile: ReturnType<typeof stairProfile>) {
  const root = new T.Group()
  const batches = new Map<number, T.Matrix4[]>()
  const item = new T.Object3D()
  const box: Box = (color, size, [x, y, z, tilt = 0]) => {
    item.position.set(x, y, z)
    item.rotation.x = tilt
    item.scale.set(...size)
    item.updateMatrix()
    if (!batches.has(color)) batches.set(color, [])
    batches.get(color)!.push(item.matrix.clone())
  }
  for (const [z, y] of [
    [0, 0],
    [profile.length, profile.rise],
  ]) {
    for (const side of [-1, 1]) {
      box(0x30485c, [12, 12, 0.12], [side * 7.24, y + 1.5, z])
      box(0x9e865d, [0.09, 3, 0.16], [side * 1.23, y + 1.5, z])
    }
    box(0x30485c, [2.5, 6, 0.12], [0, y + 6, z])
    box(0x30485c, [2.5, 6, 0.12], [0, y - 3, z])
  }
  landing(box, 0.7, 0)
  for (const run of profile.runs) {
    fittings(box, run)
    landing(box, run.end + 0.7, run.top)
  }
  const cube = new T.BoxGeometry()
  const meshes: T.InstancedMesh<T.BoxGeometry, T.MeshLambertMaterial>[] = []
  for (const [color, matrices] of batches) {
    const material = new T.MeshLambertMaterial({ color, emissive: color >= 0xff0000 ? color : 0 })
    const mesh = new T.InstancedMesh(cube, material, matrices.length)
    matrices.forEach((m, i) => mesh.setMatrixAt(i, m))
    meshes.push(mesh)
    root.add(mesh)
  }
  return {
    root,
    dispose() {
      root.removeFromParent()
      cube.dispose()
      for (const mesh of meshes) {
        mesh.material.dispose()
        mesh.dispose()
      }
    },
  }
}
