import {
  categories,
  deckName,
  decks,
  maxPins,
  maxLayers,
  newLayer,
  readPlan,
  type Plan,
  type Layer,
  type Pin,
} from './atlas'
import { markerColor } from './narrative'

const columns = [
  'layer',
  'deck',
  'x',
  'y',
  'label',
  'note',
  'chapter',
  'character',
  'faction',
  'event',
  'status',
  'source',
  'color',
  'icon',
  'space',
  'mapChapter',
  'layerIndex',
] as const
function safeCell(value: string | number | undefined) {
  const str = String(value ?? '')
  // Prevent spreadsheet formula evaluation, including after leading whitespace.
  const escaped = /^\s*[=+\-@']/.test(str) ? "'" + str : str
  return '"' + escaped.replaceAll('"', '""') + '"'
}
export function toCSV(plan: Plan) {
  const rows = plan.layers.flatMap((layer, i) =>
    layer.pins.map((p) =>
      [
        layer.name,
        deckName(p.deck),
        p.x,
        p.y,
        p.label,
        p.note,
        p.chapter,
        p.character,
        p.faction,
        p.event,
        p.status,
        p.source,
        markerColor(layer, p),
        p.icon,
        p.space,
        plan.chapter,
        i + 1,
      ]
        .map(safeCell)
        .join(','),
    ),
  )
  return '\ufeff' + [columns.join(','), ...rows].join('\r\n')
}
function doubled(text: string, i: number, quoted: boolean) {
  return quoted && text[i] === '"' && text[i + 1] === '"'
}
function withinBounds(rows: number, cells: number) {
  if (rows > maxLayers * maxPins + 1 || cells > 40) throw Error('csv')
}
function records(raw: string) {
  const text = raw.replace(/^\ufeff/, '').replace(/\r\n?/g, '\n')
  const separator = text.split('\n', 1)[0].includes(';') ? ';' : ','
  const rows: string[][] = []
  let field = '',
    row: string[] = [],
    quoted = false
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (doubled(text, i, quoted)) {
      field += '"'
      i++
      continue
    }
    if (ch === '"') {
      quoted = !quoted
      continue
    }
    if (quoted || (ch !== separator && ch !== '\n')) {
      field += ch
      continue
    }
    row.push(field)
    field = ''
    if (ch === '\n') {
      rows.push(row)
      row = []
    }
    withinBounds(rows.length, row.length)
  }
  if (quoted) throw Error('quote')
  row.push(field)
  rows.push(row)
  return rows.filter((r) => r.some(Boolean))
}
type Cells = Record<string, string>
function number(s: string) {
  if (!/^\d+$/.test(s)) throw Error('number')
  return Number(s)
}
function csvPin(r: Cells): Pin {
  const deck = decks.find((d) => d === r.deck || deckName(d) === r.deck.toUpperCase())
  if (!deck) throw Error('deck')
  if (r.status && !categories.some((c) => c === r.status)) throw Error('status')
  return {
    deck,
    x: number(r.x),
    y: number(r.y),
    label: r.label ?? '',
    note: r.note ?? '',
    color: number(r.color || '0'),
    icon: (r.icon || 'number') as Pin['icon'],
    ...(r.chapter && { chapter: number(r.chapter) }),
    ...Object.fromEntries(
      ['character', 'event', 'faction', 'status', 'source', 'space']
        .filter((k) => r[k])
        .map((k) => [k, r[k]]),
    ),
  }
}
export function fromCSV(text: string, name: string, cap: number) {
  const [head, ...rows] = records(text)
  if (!rows.length || !['deck', 'x', 'y'].every((k) => head.includes(k))) throw Error('header')
  const layers = new Map<string, Layer>()
  let chapter = 0
  for (const cells of rows) {
    if (cells.length !== head.length) throw Error('row')
    const r: Cells = Object.fromEntries(
      head.map((k, i) => [k, cells[i].replace(/^'(?=\s*[=+@'-])/, '')]),
    )
    const id = r.layerIndex || r.layer || '1'
    if (!layers.has(id))
      layers.set(id, { ...newLayer(layers.size), mode: 'manual', name: r.layer || '' })
    layers.get(id)!.pins.push(csvPin(r))
    chapter = Math.max(chapter, r.mapChapter ? number(r.mapChapter) : cap)
  }
  return readPlan({ name: name.slice(0, 64), chapter, layers: [...layers.values()] })
}
