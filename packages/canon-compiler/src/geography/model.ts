export type PlaceId = `he-${number}`
export function placeId(raw: string): PlaceId {
  if (!/^he-(?!0+$)\d{3,}$/.test(raw)) throw Error('Invalid place id: ' + raw)
  return raw as PlaceId
}
export const precisions = ['Repère', 'Zone', 'Relatif', 'Non situé', 'Mobile'] as const
export function member<T extends string>(raw: string, allowed: readonly T[]): T {
  const value = allowed.find((key) => key === raw)
  if (!value) throw Error('Unexpected value: ' + raw)
  return value
}
export function table(text: string, header: string): string[][] {
  const [first, ...lines] = text.trimEnd().split(/\r?\n/)
  if (first !== header.replaceAll(' ', '\t')) throw Error('Expected ' + header)
  const width = header.split(' ').length
  return lines.map((line, index) => {
    const fields = line.split('\t')
    if (fields.length !== width || fields.some((value) => !value.trim()))
      throw Error('Invalid row ' + (index + 2))
    return fields
  })
}
export function searchKey(name: string) {
  return name
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
}
