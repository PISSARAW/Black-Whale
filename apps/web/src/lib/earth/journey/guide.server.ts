import { whale } from './whale.server'
import { exam } from './exam.server'
import { estate } from './estate.server'
import { tower } from './tower.server'
import { york } from './york.server'
import { greed } from './greed.server'
import { balsa } from './balsa.server'
import { ngl } from './ngl.server'
import { east } from './east.server'
import { election } from './election.server'
import { memory } from './memory.server'
import { additions } from './additions.server'
import { code } from './region'
import type { Atlas, XY } from '../types'
export type Sector = {
  id: string
  name: string
  note: string
  at?: XY
  scene: string
  chapter: number
}
export function local(a: Atlas, cap: number) {
  return [
    whale,
    exam,
    estate,
    tower,
    york,
    greed,
    balsa,
    ngl,
    east,
    election,
    memory,
    ...additions,
  ].flatMap((area) => {
    const nodes = area.nodes
      .filter(([, ch]) => (ch ? ch <= cap : cap === Infinity))
      .map(([id, ch, x, y, en, fr]) => ({ id: code(id), ch, x, y, label: a.fr ? fr : en }))
    const focus = a.pins.find((p) => p.id === code(area.focus))?.id
    const extra = nodes.some((n) => n.id === 'he-063') ? ' · Lukso' : ''
    return nodes.length
      ? [{ name: (a.fr ? area.fr : area.en) + extra, kind: area.kind, focus, nodes }]
      : []
  })
}
export function lake(a: Atlas): Sector[] {
  if (!a.outer) return []
  return [
    {
      id: 'mobius',
      name: a.fr ? 'Lac Möbius' : 'Lake Mobius',
      chapter: 344,
      at: [0.49, 0.31],
      scene: 'lake',
      note: a.fr
        ? 'Le monde humain occupe le centre du lac. Les dimensions et les rives sont schématiques. La limite du dessin ne constitue pas un littoral.'
        : 'Human lands occupy the centre of the lake. Size and shores are schematic. The frame edge is not a coastline.',
    },
  ]
}
export type Guide = ReturnType<typeof local>
