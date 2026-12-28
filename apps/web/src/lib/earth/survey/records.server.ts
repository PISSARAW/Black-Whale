import raw from '../../../../../../data/geography/places.tsv?raw'

const classes = {
  'Non situé': 'unknown',
  Relatif: 'relative',
  Zone: 'area',
  Repère: 'landmark',
  Mobile: 'mobile',
} as const
const relations = [
  '-',
  'near',
  'inside',
  'northOf',
  'southOf',
  'eastOf',
  'startsAt',
  'reachableFrom',
  'border',
] as const
export type Precision = (typeof classes)[keyof typeof classes]
export type Relation = (typeof relations)[number]

function record(line: string) {
  const fields = line.split('\t')
  const [id, kind, link, target, names, group, level, , reading, source] = fields as [
    string,
    string,
    string,
    string,
    string,
    string,
    string,
    string,
    string,
    string,
  ]
  if (fields.length !== 10 || !/^he-\d{3,}$/.test(id) || !names.trim())
    throw Error('Malformed place ' + id)
  const relation = relations.find((r) => r === link)
  if (!relation || !Object.hasOwn(classes, level))
    throw Error('Invalid geographic classification ' + id)
  if ((relation === '-') !== (target === '-')) throw Error('Incomplete relation ' + id)
  return {
    id,
    kind,
    relation,
    target,
    names,
    group,
    precision: classes[level as keyof typeof classes],
    reading,
    source,
  }
}
export type RecordRow = ReturnType<typeof record>
export function parseRegistry(text: string) {
  const rows = text.trim().split(/\r?\n/).slice(1).map(record)
  const index = new Map(rows.map((r) => [r.id, r]))
  if (index.size !== rows.length) throw Error('Duplicate geographic ID')
  for (const r of rows)
    if (r.target !== '-' && !index.has(r.target)) throw Error('Missing target ' + r.id)
  return index
}
export const records = parseRegistry(raw)
