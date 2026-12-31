import type { HumanProfile } from '@black-whale/scene-kit/tour/humanProfiles'

export type EditionLook = {
  source: string
  sources?: readonly [string, string, string]
  common: Partial<HumanProfile>
  manga?: Partial<HumanProfile>
  ova?: Partial<HumanProfile>
  anime?: Partial<HumanProfile>
  notes?: readonly [string, string, string]
  iris?: readonly [number, number, number]
}

export const editionKeys = ['manga', 'ova', 'anime'] as const
