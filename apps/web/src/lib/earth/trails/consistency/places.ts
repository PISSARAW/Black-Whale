// Only compare disjoint, identified zones. Unknown coordinates cannot prove a conflict.
const zones = [
  ['ship', 'black-whale-1', 'he-115', 'he-116', 'he-117', 'Tier 5'],
  ['arena', 'he-044', 'he-045', 'he-046'],
  ['meteor', 'he-060', 'he-061', 'he-062', 'he-162'],
  [
    'york',
    'he-047',
    'he-048',
    'he-049',
    'he-050',
    'he-051',
    'he-052',
    'he-053',
    'he-054',
    'he-055',
    'he-056',
    'he-059',
  ],
  ['island', 'he-014', 'he-015', 'he-016', 'he-017', 'he-018'],
  ['association', 'he-104', 'he-105'],
  ['kakin', 'he-008'],
  ['lukso', 'he-063', 'he-064', 'he-131'],
] as const
const area = new Map<string, string>()
for (const [zone, ...ids] of zones) for (const id of ids) area.set(id, zone)
export function disjoint(a: string, b: string) {
  const first = area.get(a),
    second = area.get(b)
  return !!first && !!second && first !== second
}
