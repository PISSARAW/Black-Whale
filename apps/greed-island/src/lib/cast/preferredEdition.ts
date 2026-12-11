import type { CastCharacter } from './types'

const priority = [1, 2, 0] as const
const nonVisualAppearance = /^(?:Mention|Tombe|Voix)\s*·/

export function hasVisualAppearance(appearance: string | null | undefined) {
  return Boolean(appearance && !nonVisualAppearance.test(appearance))
}

export function preferredCastEdition(appearances: CastCharacter['appearances']) {
  return (
    priority.find((index) => hasVisualAppearance(appearances[index])) ??
    priority.find((index) => appearances[index]) ??
    0
  )
}
