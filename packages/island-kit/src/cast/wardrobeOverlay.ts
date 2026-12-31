import type { HumanProfile } from '@black-whale/scene-kit/tour/humanProfiles'
import type { EditionLook } from './editionLookTypes'

type Looks = Readonly<Partial<Record<string, EditionLook>>>

function combineProfile(
  base: Partial<HumanProfile> | undefined,
  patch: Partial<HumanProfile> | undefined,
) {
  if (!patch || !base) return patch ?? base
  const profile = { ...base, ...patch }
  if (patch.faceFeatures && base.faceFeatures)
    profile.faceFeatures = { ...base.faceFeatures, ...patch.faceFeatures }
  if (patch.proportions && base.proportions)
    profile.proportions = { ...base.proportions, ...patch.proportions }
  return profile
}

function combineLook(base: EditionLook, patch: EditionLook): EditionLook {
  const sources = [0, 1, 2].map((version) => {
    const variant = [patch.manga, patch.ova, patch.anime][version]
    return (
      patch.sources?.[version] ??
      (variant ? patch.source : (base.sources?.[version] ?? base.source))
    )
  }) as [string, string, string]
  const notes = [0, 1, 2].map(
    (version) => patch.notes?.[version] || base.notes?.[version] || '',
  ) as [string, string, string]

  return {
    source: base.source,
    sources,
    notes,
    common: combineProfile(base.common, patch.common) ?? {},
    manga: combineProfile(base.manga, patch.manga),
    ova: combineProfile(base.ova, patch.ova),
    anime: combineProfile(base.anime, patch.anime),
    iris: patch.iris ?? base.iris,
  }
}

export function overlayWardrobes(base: Looks, patches: readonly Looks[]): Looks {
  const result = { ...base }
  for (const patch of patches) {
    for (const [id, look] of Object.entries(patch)) {
      if (!look) continue
      const previous = result[id]
      result[id] = previous ? combineLook(previous, look) : look
    }
  }
  return result
}
