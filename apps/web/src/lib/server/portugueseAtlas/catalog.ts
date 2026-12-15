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
  documents: portugueseDocuments,
} = createAtlas({
  prefix: '/pt-br',
  terms: ['andar', 'convés', 'deck', 'piso', 'nível'],
  places,
  practical,
  copy,
  alternateQuestions,
  roomAliases,
})
export type Room = (typeof rooms)[number]
