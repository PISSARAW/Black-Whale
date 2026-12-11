import { expeditionCastAppearance } from './cast/expeditionLook'
import type { TourCharacter } from './tourCharacters'

export function expeditionModels(character: TourCharacter) {
  const primary = expeditionCastAppearance(character.id, 1)
  const anime = expeditionCastAppearance(character.id, 2)
  const alternate =
    primary?.version === 1 && anime?.version === 2
      ? character.model.replace(/\.glb$/, '-2011.glb')
      : undefined
  return { primary: character.model, alternate }
}
