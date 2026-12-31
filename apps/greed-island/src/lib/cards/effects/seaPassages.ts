import type { Book } from '../book'
import { offset } from '@black-whale/island-kit/placeLayout'
import { caveRoom } from '@black-whale/island-kit/relativeTerrain'
import type { FieldProp } from './state'

export const seaPassages = ['galerie ouest', 'puits central', 'arches de l’est']

export function seaPassageProps(book: Book): FieldProp[] {
  const layout = seaPassages.indexOf(book.field.fields['grotte-mer'])
  if (layout < 0 || !book.material.some(({ id, used }) => id === '002' && !used)) return []
  const doors = [
    offset(caveRoom, -0.75, -1.08),
    offset(caveRoom, 0.9, 0),
    offset(caveRoom, -0.75, 1.08),
  ]
  return doors.map((point, index) => {
    const passage = seaPassages[(index + layout) % seaPassages.length]
    return {
      key: -101 - index,
      id: '002',
      form: 'passage',
      name: passage,
      size: 0.42 + ((2 * index + layout) % 3) * 0.1,
      point,
      passage,
    }
  })
}
