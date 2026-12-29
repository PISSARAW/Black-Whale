import type { SceneFilter, sceneIndex } from './sceneIndex'

export function isCharacter(filter: SceneFilter) {
  return !!filter.key?.startsWith('character:')
}

export function filterQuery(filters: SceneFilter[]) {
  const other = filters.find((f) => !isCharacter(f))
  return {
    follow: filters.find(isCharacter)?.key?.slice('character:'.length) ?? '',
    filter: other?.key ?? '',
    q: other && !other.key ? other.label : '',
  }
}

// Rebuild sets from the current reader's server-filtered index, including on shared links.
export function readFilters(search: string, index: ReturnType<typeof sceneIndex>) {
  const params = new URLSearchParams(search)
  const filters: SceneFilter[] = []
  const filter = index.groups.get(params.get('filter') ?? '')
  const person = index.groups.get('character:' + params.get('follow'))
  const text = params.get('q')?.trim()
  if (filter && !isCharacter(filter)) filters.push(filter)
  else if (text) filters.push(index.search(text))
  if (person && !params.get('compare')) filters.push(person)
  return filters
}
