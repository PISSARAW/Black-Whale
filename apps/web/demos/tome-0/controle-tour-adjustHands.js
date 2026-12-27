export function adjustHands({ cam, list, sole, measure, pos, world, id, record, r }) {
  cam.updateMatrixWorld()
  for (const a of list) {
    const { o, h, b, feet, hands, stat: s } = a
    if (o.visible !== a.visible) {
      s.change++
      a.visible = o.visible
    }
    if (!o.visible) continue
    const y = sole(feet)
    if (!measure) continue
    const points = [pos(b), pos(h), ...hands.map(pos), ...feet.map(pos)]
    const center = points[0]
    if (!s.hits) s.hits = {}
    function check(name, flag) {
      if (flag) s.hits[name] = (s.hits[name] || 0) + 1
    }
    const room =
      s.room?.[0] || world.children.find((x) => x.visible && !x.userData.role && x.name)?.name
    const x = center.x,
      z = center.z
    if (room === 'Cabinet du doyen') {
      check('bureau', Math.abs(x) < 1.76 && z > -1.57 && z < -0.13)
      check('paroi', Math.hypot(x, z) > 4.63 && z < 0)
    }
    if (room === 'Alcôve familiale') {
      check('paroi', Math.hypot(x, z) > 3.71)
      if (
        id.startsWith('P18.') ||
        (record.retour === 'examen' && record.start >= 117 * 24 && record.start < 222 * 24)
      ) {
        check(
          'pupitre',
          Math.abs(Math.abs(x) - 1.13) < 0.84 &&
            Math.min(Math.abs(z + 0.89), Math.abs(z - 1.04)) < 0.45,
        )
      } else check('table', Math.abs(x) < 1.51 && Math.abs(z + 0.04) < 0.74)
    }
    if (id === 'race' && ['kurapika', 'pairo'].includes(s.role))
      check('sortie', Math.abs(x) > 1.65 || z < -0.25)
    if (a.prev)
      points.forEach((p, i) => {
        const k = i < 2 ? 'jump' : i < 4 ? 'hand' : 'foot'
        s[k] = Math.max(s[k] || 0, r(p.distanceTo(a.prev[i])))
      })
    a.prev = points
    const snapshot = points.slice(0, 2).map((p) => p.toArray().map(r))
    if (!s.start) {
      s.start = snapshot
      s.feet = feet.map((f) => pos(f).toArray().map(r))
      s.room = world.children
        .filter((x) => x.visible && !x.userData.role)
        .map((x) => x.name)
        .filter(Boolean)
        .slice(0, 5)
    }
    s.end = snapshot
    s.tilt = Math.max(
      s.tilt,
      r(Math.abs(points[1].y - points[0].y) / Math.max(0.001, points[0].distanceTo(points[1]))),
    )
    s.min = Math.min(s.min, r(y))
    s.max = Math.max(s.max, r(y))
    if (
      points.some((p) => {
        const q = p.clone().project(cam)
        return Math.abs(q.x) < 1.07 && Math.abs(q.y) < 1.07 && Math.abs(q.z) < 1
      })
    )
      s.seen++
  }
}
