import { theories } from './catalog'
import { foldSearch } from '@black-whale/archive/search/text'

// Version one is immutable. New editions and language switches keep the same slug.
const paths = new Map(
  theories.map(({ id, versions }) => {
    const words = foldSearch(versions[0].title.en).split(' ').slice(0, 9)
    const slug = /^bw-\d+$/.test(id) ? [id, ...words].join('-') : id
    return [id, '/theories/' + slug] as const
  }),
)

export function theoryPath(id: string) {
  const path = paths.get(id)
  if (!path) throw new Error('Unregistered theory ' + id)
  return path
}

export function theoryRoutes() {
  return [...paths.values()]
}
