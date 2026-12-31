import type { CastDetails } from './types'

type Staging = readonly [
  personality: string,
  behavior: string,
  appearance: string,
  delivery: string,
  silhouette: NonNullable<CastDetails['silhouette']>,
  palette: readonly [string, string, string],
]

export function profile(source: string, staging: Staging): CastDetails {
  const [personality, behavior, appearance, delivery, silhouette, palette] = staging
  return {
    personality,
    behavior,
    appearance,
    delivery,
    silhouette,
    palette,
    reference: `https://hunterxhunter.fandom.com/wiki/${source}`,
  }
}
