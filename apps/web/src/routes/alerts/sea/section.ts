import * as T from 'three'
import { architecture } from '$lib/war/movements/scene/architecture'
import { paths, plank, release, slab, Solids, type Plan } from '$lib/war/movements/scene/geometry'
import type { Atlas } from '$lib/war/movements/model'
import type { Deck } from '../watch'

// At ship scale only draw the shell and partitions. The selected floor gets
// the same fittings, room numbers, lamps and thresholds as the walk.
function miniature(hull: T.Vector2[], plan?: Plan) {
  const shape = new T.Shape(hull.map((v) => new T.Vector2(v.x, -v.y)))
  const shell = new T.ExtrudeGeometry(shape, { depth: 4, bevelEnabled: false })
  shell.rotateX(-Math.PI / 2).translate(0, -4.04, 0)
  const root = new T.Group()
  root.add(new T.Mesh(shell, new T.MeshStandardMaterial({ color: 0x365764 })))
  const walls = new Solids()
  for (const [i, a] of hull.entries()) {
    const edge = plank(a, hull[(i + 1) % hull.length])
    edge(walls, { depth: 0.53, height: 0.55, y: 0, tint: 0xffdf96 })
    edge(walls, { depth: 0.3, height: 0.23, y: -3.8, tint: 0x87a5ae })
  }
  for (const [a, b] of paths(plan?.walls ?? '')) {
    if (!b) continue
    const span = plank(a, b)
    span(walls, { depth: 0.53, height: 2.1, y: 1.04, tint: 0x0c2431 })
    span(walls, { depth: 0.57, height: 0.12, y: 2.14, tint: 0xc2cecb })
  }
  if (plan)
    root.add(
      slab(paths(plan.floors), new T.MeshStandardMaterial({ color: 0xaa8965, side: T.DoubleSide })),
    )
  root.add(walls.build(new T.MeshBasicMaterial()))
  return root
}

export function section(decks: Deck[], plans: Atlas['plans']) {
  const root = new T.Group()
  const models = decks.map((d) => {
    const plan = plans['tier-' + d.number]
    const hull = d.hull.map(([x, z]) => new T.Vector2(x, z))
    const group = miniature(hull, plan)
    group.position.y = (3 - d.number) * 55
    group.userData.deck = d.number
    root.add(group)
    return { group, plan, n: d.number }
  })
  let current = '',
    detail: T.Group | undefined
  function select(n: number, sub: string) {
    const id = n + sub
    if (id === current) return
    current = id
    if (detail) release(detail)
    detail = undefined
    const item = models.find((m) => m.n === n)
    for (const m of models) {
      m.group.visible = !n || (m === item && !m.plan)
      m.group.position.y = n ? 0 : (3 - m.n) * 55
    }
    const plan = plans[sub] ?? item?.plan
    if (!plan) return
    detail = architecture(plan, new T.Vector3(0, -100, 0)).root
    detail.userData.deck = n
    root.add(detail)
  }
  return { root, select }
}
