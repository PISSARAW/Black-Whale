import { createAtlas } from '../tourAtlas/catalog'
import { alternateQuestions, roomAliases } from './variants'
import { places } from './places'
import { practical } from './practical'
import { copy } from './copy'
export const {
  root,
  walk,
  faq,
  media,
  share,
  map,
  floors,
  rooms,
  videos,
  variants,
  guide,
  pages,
  catalog,
  documents: spanishDocuments,
} = createAtlas({
  prefix: '/es',
  terms: ['piso', 'planta', 'nivel', 'cubierta'],
  places,
  practical,
  copy,
  alternateQuestions,
  roomAliases,
})
export type Room = (typeof rooms)[number]
