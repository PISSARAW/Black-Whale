import { islandPoint } from '../../../../../packages/canon-compiler/src/geography/atlas/voyage'
import { regions } from './regions.server'
import { directory } from './urban/sites.server'
import { mainlands } from '../../../../../packages/canon-compiler/src/geography/atlas/mainlands'
import { islands } from '../../../../../packages/canon-compiler/src/geography/atlas/islands'
import { powers } from '../../../../../packages/canon-compiler/src/geography/atlas/powers'
import { members, mitene } from '../../../../../packages/canon-compiler/src/geography/atlas/mitene'
import {
  outerAtlas,
  toLake,
} from '../../../../../packages/canon-compiler/src/geography/atlas/world'
import { landmarks } from '../../../../../packages/canon-compiler/src/geography/atlas/landmarks'
import type { Area } from '../../../../../packages/canon-compiler/src/geography/atlas/projection'
import type { Atlas, Patch, Pin, XY } from './types'

// Conservative reading gates, not first appearances. Never ship the editorial registry.
const names: Record<string, [string, string]> = {
  'he-001': ['Yorbian Continent', 'Continent yorubien'],
  'he-002': ['Azian Continent', 'Continent azien'],
  'he-003': ['Minbo', 'Minbo'],
  'he-004': ['Kukan’yu', 'Kukan’yu'],
  'he-005': ['Saherta', 'Saherta'],
  'he-006': ['Begerossé', 'Begerossé'],
  'he-007': ['Ochima', 'Ochima'],
  'he-008': ['Kakin', 'Kakin'],
  'he-031': ['Exam hotel', 'Hôtel de l’examen'],
  'he-036': ['Kukuroo Mountain', 'Mont Kukuru'],
  'he-044': ['Heavens Arena', 'Tour céleste'],
  'he-047': ['Yorknew City', 'York Shin'],
  'he-066': ['Greed Island', 'Greed Island'],
  'he-083': ['Mitene Union', 'Union de Mitene'],
  'he-084': ['NGL', 'NGL'],
  'he-085': ['Rokario', 'Rokario'],
  'he-086': ['Hass', 'Hass'],
  'he-087': ['West Gorteau', 'Gorutô Ouest'],
  'he-088': ['East Gorteau', 'Gorutô Est'],
  'he-109': ['Lake Mobius', 'Lac Möbius'],
  'he-110': ['Dark Continent', 'Continent caché'],
  'he-120': ['New Continent', 'Nouveau Continent'],
}
const gates: Record<string, number> = {
  'he-031': 39,
  'he-036': 43,
  'he-044': 44,
  'he-047': 71,
  'he-066': 185,
}
const centers: XY[] = [
  [54, 45],
  [28, 83],
  [40, 125],
  [158, 141],
  [213, 110],
  [210, 67],
  [41, 164],
  [50, 161],
  [61, 158],
  [68, 162],
  [74, 161],
]
export function catalogue(limit: number | null, fr: boolean): Atlas {
  const cap = limit === null ? Infinity : Number.isSafeInteger(limit) ? limit : 0
  const outer = cap >= 344
  const factor = outer ? 6.25 : 1
  const convert = (p: XY) => (outer ? toLake(p) : p)
  const patches: Patch[] = [],
    pins: Pin[] = []
  function patch(a: Area, band: Patch['band']) {
    patches.push({
      id: a.place ?? a.id,
      band,
      ring: a.view === 'lake' ? a.points : a.points.map(convert),
    })
  }
  function pin(id: string, at: XY, meta: Pick<Pin, 'group' | 'zoom' | 'chapter'>) {
    if (cap >= meta.chapter) pins.push({ id, label: names[id]![fr ? 1 : 0], at, ...meta })
  }
  if (outer) {
    patch(outerAtlas.lake, 'ocean')
    pin('he-109', [0.49, 0.31], { group: 'world', zoom: 1, chapter: 344 })
    pin('he-110', [0.5, 0.1], { group: 'world', zoom: 1, chapter: 344 })
  }
  if (cap >= 359) {
    patch(outerAtlas.destination, 'land')
    pin('he-120', islandPoint([0.695, 0.49]), { group: 'world', zoom: 12, chapter: 359 })
  }
  function loadLand() {
    for (const a of [...mainlands, ...islands]) {
      if (a.place === 'he-066' && cap < 185) continue
      patch(a, mainlands.includes(a) ? 'land' : 'isle')
    }
  }
  if (cap >= 39) loadLand()
  if (cap >= 190) patch(mitene, 'isle')
  pin('he-001', convert([0.2, 0.69]), { group: 'continent', zoom: 2 * factor, chapter: 190 })
  pin('he-002', convert([0.82, 0.38]), { group: 'continent', zoom: 2 * factor, chapter: 190 })
  pin('he-083', convert([0.23, 0.9]), { group: 'continent', zoom: 6 * factor, chapter: 190 })
  ;[...powers, ...members].forEach((a, i) => {
    const chapter = i < 6 ? 346 : 190
    if (cap < chapter) return
    patch(a, i < 6 ? 'nation' : 'member')
    const [x, y] = centers[i]!
    pin(a.place!, convert([x / 256, y / 179]), {
      group: 'country',
      zoom: (i < 6 ? 3 : 12) * factor,
      chapter,
    })
  })
  for (const l of landmarks)
    pin(l.place, convert(l.point), { group: 'site', zoom: 5 * factor, chapter: gates[l.place]! })
  const atlas = {
    limit,
    fr,
    outer,
    inset: outer ? outerAtlas.inset : undefined,
    patches,
    pins,
    home: factor,
  }
  regions(atlas, cap, convert)
  return { ...atlas, directory: directory(atlas, cap) }
}
