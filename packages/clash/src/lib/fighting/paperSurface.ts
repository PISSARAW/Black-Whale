import { cleanFortuneInk } from './ghostwriterInk'
import { textureOriginAvailable } from './hisokaTextureOrigin'
import { dolphinBody } from './dolphinBodies'
import { documentExists } from './paperDocuments'
import type { PaperTexture } from './paperDocumentTypes'
import type { PreparedEntity } from './preparationTypes'
import type { FightState } from './types'

export function paperTextureLive(
  state: FightState,
  entry: PreparedEntity,
  layer: PaperTexture,
): boolean {
  if (!documentExists(state, entry)) return false
  const actor = dolphinBody(state, layer.owner)
  return Boolean(actor && textureOriginAvailable(state, { actor, source: layer }))
}

export function displayedDocumentText(state: FightState, entry: PreparedEntity): string {
  const paper = cleanFortuneInk(state, entry).document
  if (!paper) return ''
  if (paper.appearanceText !== undefined) return paper.appearanceText
  const layers = (paper.textures ?? []).filter((layer) => paperTextureLive(state, entry, layer))
  return layers.at(-1)?.text ?? paper.text
}
