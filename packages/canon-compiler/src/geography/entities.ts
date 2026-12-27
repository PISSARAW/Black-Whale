import { member, placeId, precisions, searchKey, table } from './model.js'
const kinds = [
  'continent',
  'country',
  'region',
  'district',
  'city',
  'settlement',
  'building',
  'interior',
  'landmark',
  'island',
  'transport',
  'water',
  'vessel',
  'neighborhood',
] as const
export function places(text: string) {
  const rows = table(text, 'id kind relation target names group precision note reading source')
  return rows.map((fields) => {
    const [key, kind, relation, target, names, group, precision, note, reading, source] =
      fields as [string, string, string, string, string, string, string, string, string, string]
    const aliases = names.split(' / ').map((s) => s.trim())
    const keys = aliases.map(searchKey)
    if (keys.includes('')) throw Error('Empty alias ' + key)
    return {
      id: placeId(key),
      kind: member(kind, kinds),
      relation,
      target,
      aliases,
      keys,
      group,
      precision: member(precision, precisions),
      note,
      reading,
      source,
      shipLocationId: key === 'he-115' ? 'black-whale-1' : undefined,
    }
  })
}
export type Place = ReturnType<typeof places>[number]
