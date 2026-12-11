import { day, gameTime, type FieldState } from './cards/effects/state'

export type WardrobeEdition = 1 | 2

export function wardrobeEdition(field: FieldState | undefined, now = Date.now()): WardrobeEdition {
  if (!field) return 1
  const current = Math.floor(gameTime(field, now) / day)
  const elapsed = current - (field.wardrobeDay ?? current)
  return elapsed % 2 === 0 ? 1 : 2
}
