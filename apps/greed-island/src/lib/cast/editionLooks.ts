import { bomberLooks } from './editionBombers'
import { leadLooks } from './editionLeads'
import { playerLooks } from './editionPlayers'
import { brigadeLooks } from './editionBrigade'
import { extraLooks } from './editionExtras'
import { outsideLooks } from './editionOutside'
import { editionKeys } from './editionLookTypes'
import { overlayWardrobes } from './wardrobeOverlay'
import { animeFallbackWardrobe } from './animeFallbackWardrobe'
import { ovaBrigadeWardrobe } from './ovaBrigadeWardrobe'
import { ovaFinaleWardrobe } from './ovaFinaleWardrobe'
import { ovaGoreinuWardrobe } from './ovaGoreinuWardrobe'
import { ovaLeadWardrobe } from './ovaLeadWardrobe'
import { ovaSupportingWardrobe } from './ovaSupportingWardrobe'

const baseLooks = {
  ...leadLooks,
  ...playerLooks,
  ...brigadeLooks,
  ...extraLooks,
  ...outsideLooks,
  ...bomberLooks,
}

export const editionLooks = overlayWardrobes(baseLooks, [
  animeFallbackWardrobe,
  ovaLeadWardrobe,
  ovaBrigadeWardrobe,
  ovaSupportingWardrobe,
  ovaFinaleWardrobe,
  ovaGoreinuWardrobe,
])

export function editionDetails(id: string, version: number) {
  const look = editionLooks[id]
  if (!look) return undefined
  return {
    source: look.sources?.[version] ?? look.source,
    note: look.notes?.[version] || undefined,
    iris: look.iris?.[version],
    profile: { ...look.common, ...look[editionKeys[version]] },
  }
}
