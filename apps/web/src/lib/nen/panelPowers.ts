import type { HatsuId } from './hatsuProfiles.gen'

// The archive owns these gestures. Other powers keep the site-wide interaction layer.
export const panelPowers = [
  'emperor-time',
  'bungee-gum',
  'skill-hunter',
  'contagion',
  'double-machine-gun',
  'chain-jail',
  'ripper-cyclotron',
  'texture-surprise',
  'indoor-fish',
  'melody-enchanting-music',
] as const satisfies readonly HatsuId[]

export type PanelPower = (typeof panelPowers)[number]
export function isPanelPower(id: string | undefined): id is PanelPower {
  return panelPowers.some((power) => power === id)
}
