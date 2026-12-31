import { duelPit } from '@black-whale/island-kit/geography'
import { genthruDrop, genthruPhase, genthruRock, genthruRope } from '../../genthruField'
import { distance } from '../../terrain'
import type { ObjectContext } from '../objects'
import { projectObject } from './worldObjects'

export function genthruRockAction(context: Omit<ObjectContext, 'material' | 'target' | 'detail'>) {
  const { book, stage, position } = context
  if (!book.field.fields[genthruPhase] || distance(position, genthruRope) > 1.8)
    return 'Approche-toi de la corde du piège.'
  if (book.field.fields[genthruPhase] !== 'fosse')
    return 'Attire d’abord Genthru au-dessus de la fosse.'
  const material = book.material.find(
    ({ id, used, expired }) => id === genthruRock && !used && !expired,
  )
  if (!material || !stage) return 'Utilise Gain sur le gros rocher, puis actionne la corde.'
  return projectObject(
    {
      ...context,
      material,
      target: '',
      detail: '',
      stage: { ...stage, locate: () => ({ point: duelPit }) },
    },
    {
      range: 0,
      peak: 5,
      fall: true,
      form: 'rock',
      name: 'Gros rocher',
      size: 3,
      source: genthruDrop,
    },
  )
}
