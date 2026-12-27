export function inspectMounts(T, world) {
  const rows = [],
    grid = new Map(),
    birds = [],
    v = (...a) => new T.Vector3(...a),
    pt = v(),
    near = v()
  function build() {
    world.updateMatrixWorld(true)
    function visit(o) {
      if (!o.visible) return
      if (o.userData.rig === 'Tour · oiseau') {
        birds.push(o)
        return
      }
      if (o.userData.role || o.userData.rein) return
      if (o.isMesh) {
        const g = o.geometry,
          pos = g.attributes.position,
          idx = g.index
        const read = (i) =>
          v()
            .fromBufferAttribute(pos, idx ? idx.getX(i) : i)
            .applyMatrix4(o.matrixWorld)
        for (let i = 0; i < (idx || pos).count; i += 3) {
          const a = read(i),
            b = read(i + 1),
            c = read(i + 2)
          if (Math.max(a.y, b.y, c.y) < 0.14 || Math.min(a.y, b.y, c.y) > 4.1) continue
          const x = Math.floor(Math.min(a.x, b.x, c.x)),
            X = Math.floor(Math.max(a.x, b.x, c.x))
          if (x > 9 || X < -9) continue
          const z = Math.floor(Math.min(a.z, b.z, c.z)),
            Z = Math.floor(Math.max(a.z, b.z, c.z))
          const tri = new T.Triangle(a, b, c)
          tri.id = o.parent.name || o.name || o.parent.parent?.name || 'decor'
          for (let l = Math.max(-10, x); l <= Math.min(10, X); l++)
            for (let m = z; m <= Z; m++) {
              const k = l * 2000 + m
              if (!grid.has(k)) grid.set(k, [])
              grid.get(k).push(tri)
            }
        }
      }
      for (const c of o.children) visit(c)
    }
    visit(world)
  }
  function frame() {
    if (!rows.length) build()
    rows.push(
      birds.map((o) => {
        o.updateWorldMatrix(true, true)
        const hit = {},
          xyz = (x) => x.toArray().map((n) => Math.round(n * 100000) / 100000)
        for (const [name, y, z, r] of [
          ['Bassin', 0, -0.52, 0.51],
          ['Bassin', 0, 0, 0.62],
          ['Bassin', 0, 0.51, 0.5],
          ['Tête', 0, 0.12, 0.28],
          ['Tête', 0, 0.55, 0.16],
          ['Cou', 0.54, 0.15, 0.23],
          ['Paquetage', 0.64, 0, 0.57],
          ['Paquetage', 1.18, 0, 0.44],
          ['Pied G', 0, 0.2, 0.08],
          ['Pied D', 0, 0.2, 0.08],
        ]) {
          const obj = o.getObjectByName(name)
          if (!obj?.visible) continue
          pt.set(0, y, z).applyMatrix4(obj.matrixWorld)
          const radius = r * o.scale.x
          for (let x = Math.floor(pt.x - radius); x <= pt.x + radius; x++)
            for (let z = Math.floor(pt.z - radius); z <= pt.z + radius; z++) {
              for (const tri of grid.get(x * 2000 + z) || []) {
                tri.closestPointToPoint(pt, near)
                if (pt.distanceToSquared(near) < radius ** 2) hit[tri.id + ' ' + name] = xyz(near)
              }
            }
        }
        const foot = (d) =>
          xyz(v(0, -0.072, 0.2).applyMatrix4(o.getObjectByName('Pied ' + d).matrixWorld))
        return [o.userData.role, xyz(o.getWorldPosition(v())), foot('G'), foot('D'), hit]
      }),
    )
  }
  return { rows, frame }
}
