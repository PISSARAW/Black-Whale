import { createRenderer } from '../tourAtlas/render'
import * as atlas from './catalog'
import * as variants from './variants'
import { labels } from './labels'
export const response = createRenderer(atlas, {
  ...variants,
  labels,
  prefix: '/pt-br',
  tag: 'pt-BR',
})
