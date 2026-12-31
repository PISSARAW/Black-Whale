import type { WardrobeEdition } from '../expeditionWardrobe'
import { castById } from '@black-whale/island-kit/cast/catalogue'
import { hasVisualAppearance } from '@black-whale/island-kit/cast/preferredEdition'
import type { CastModelOptions } from '@black-whale/island-kit/cast/tourModel'

export function expeditionCastAppearance(id: string, preferred: WardrobeEdition = 1) {
  const character = castById.get(id === 'biscuit-krueger' ? 'biscuit-krueger-bisky' : id)
  if (!character) return undefined
  const other = preferred === 1 ? 2 : 1
  const version = [preferred, other].find((edition) =>
    hasVisualAppearance(character.appearances[edition]),
  )
  if (version === undefined) return undefined
  return { character, version, mode: 'tour' } satisfies CastModelOptions
}
