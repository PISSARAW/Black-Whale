import { duelPit } from '@black-whale/island-kit/geography'
import type { Book } from './cards/book'
import type { FieldProp } from './cards/effects/state'

export const genthruPhase = 'genthru:combat'
export const genthruRope = { x: 148, y: 296 }
export const genthruArena = {
  name: 'Genthru',
  centre: duelPit,
  home: { x: 154, y: 296 },
  pit: duelPit,
}
export const genthruRock = '25008'
export const genthruDrop = 'genthru:chute'

export function genthruField(book: Book): FieldProp[] {
  return book.field.fields[genthruPhase]
    ? [
        {
          key: -642,
          id: genthruRock,
          source: 'genthru:corde',
          form: 'rope',
          name: 'Corde du piège',
          point: genthruRope,
          size: 0.6,
        },
      ]
    : []
}
