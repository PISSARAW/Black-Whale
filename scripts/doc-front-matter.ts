export interface FrontMatter {
  titre?: string
  etage?: number
  couvre?: string[]
  'depend-de'?: string[]
  'revu-le'?: string
  empreinte?: string
  decisions?: string[]
}

type RawFields = Partial<Record<keyof FrontMatter, string[]>>

function parseField(
  fields: RawFields,
  match: RegExpMatchArray,
  currentKey: keyof FrontMatter | null,
): keyof FrontMatter | null {
  const key = match[1] as keyof FrontMatter
  const value = match[2].trim()
  if (value.startsWith('[') && value.endsWith(']')) {
    fields[key] = value
      .slice(1, -1)
      .split(',')
      .map((s) => s.trim().replace(/^['"]|['"]$/g, ''))
      .filter(Boolean)
    return currentKey
  }
  fields[key] = value === '' ? [] : [value]
  return value === '' ? key : null
}

export function parseFrontMatter(source: string): FrontMatter | null {
  const match = source.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---/)
  if (!match) return null
  const body = match[1]
  const result: RawFields = {}
  const lines = body.split('\n')
  let currentKey: keyof FrontMatter | null = null
  for (const line of lines) {
    const keyMatch = line.match(/^(\w[\w-]*):\s*(.*)$/)
    if (keyMatch) {
      currentKey = parseField(result, keyMatch, currentKey)
    } else if (line.trim().startsWith('- ') && currentKey) {
      const value = line
        .trim()
        .slice(2)
        .trim()
        .replace(/^['"]|['"]$/g, '')
      const arr = result[currentKey] ?? []
      arr.push(value)
      result[currentKey] = arr
    }
  }
  return normalizeFields(result)
}

function normalizeFields(result: RawFields): FrontMatter {
  const { etage, titre, 'revu-le': reviewed, empreinte, ...fields } = result
  const parsed: FrontMatter = fields
  if (etage !== undefined) parsed.etage = Number(etage[0])
  if (titre !== undefined) parsed.titre = titre[0]
  if (reviewed !== undefined) parsed['revu-le'] = reviewed[0]
  if (empreinte !== undefined) parsed.empreinte = empreinte[0]
  return parsed
}
