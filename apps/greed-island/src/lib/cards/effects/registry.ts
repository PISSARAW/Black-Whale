import { placeEffects } from './places'
import { serviceEffects } from './services'
import { toolEffects } from './tools'
import { creatureEffects } from './creatures'
import { remedyEffects } from './remedies'
import { equipmentEffects } from './equipment'
import { freeEffects } from './free'

import type { Effects } from './play'

let effects: Effects | undefined

export function effectsOf(id: string) {
  effects ??= {
    ...placeEffects,
    ...toolEffects,
    ...serviceEffects,
    ...creatureEffects,
    ...remedyEffects,
    ...equipmentEffects,
    ...freeEffects,
  }
  return effects[id] ?? []
}
