import { parsePathname } from '../i18n/config'
import type { HatsuProfile } from './hatsuRegistry'
import { requiresCharacterTarget } from './siteHatsuTargets'
import { manifestFor } from './targeting'

// A click cannot establish a death, a negotiated infection or the four
// conditions of the book. These need a scene with state and a timeline.
const staged = new Set(['infection', 'resurrection', 'theft'])
const needsMap = (profile: HatsuProfile) =>
  requiresCharacterTarget(profile.kind) || profile.kind === 'arrow' || profile.kind === 'capture'

/** One owner for pointer input, timers and aura expenditure on each route. */
const localGames = new Set(['hunt', 'strategy', 'infiltration', 'fighting', 'greed-island'])
const reading = new Set([
  'chapters',
  'questions',
  'journeys',
  'war',
  'results',
  'scenarios',
  'archive-coverage',
  'cite',
  'cinema',
  'simulations',
  'black-whale',
])

export function nenSurface(pathname: string) {
  const path = parsePathname(pathname).path.replace(/\/+$/, '')
  const root = path.split('/')[1]
  if (!root || reading.has(root)) return 'practice'
  if (localGames.has(root)) return 'local'
  if (path === '/tour' || path === '/reconstruction') return 'world'
  if (['arena', 'investigation'].includes(root!) || path === '/tour/morena') return 'rules'
  if (['tour', 'reconstruction'].includes(root!)) return 'local'
  return path === '/ship' ? 'map' : 'site'
}

export type NenSurface = ReturnType<typeof nenSurface>

export function usesSiteEffects(surface: NenSurface, profile: HatsuProfile) {
  if (profile.kind === 'coercive-beast') return false
  if (surface !== 'site' && surface !== 'map') return false
  if (!manifestFor(profile.id) || staged.has(profile.kind)) return false
  if (needsMap(profile)) return surface === 'map'
  return true
}

export function surfaceHint(
  surface: NenSurface,
  profile: HatsuProfile,
  { fr, equipped }: { fr: boolean; equipped: boolean },
) {
  if (profile.kind === 'coercive-beast') return profile.rule
  if (surface === 'world' && profile.kind === 'infection')
    return fr
      ? 'Contagion se joue à la table de Morena. La négociation, le baiser et le meurtre en sont les conditions.'
      : 'Play Contagion at Morena’s table. It requires negotiation, a kiss and a witnessed murder.'
  if (equipped) return profile.rule
  return routeHint(surface, profile, fr)
}

function routeHint(surface: NenSurface, profile: HatsuProfile, fr: boolean) {
  if (surface === 'local')
    return fr
      ? 'Ce mode utilise ses propres commandes Nen. La technique portée reste en réserve.'
      : 'This mode uses its own Nen controls. Your equipped ability is on standby.'
  if ((surface === 'site' || surface === 'map') && staged.has(profile.kind))
    return fr
      ? 'Les conditions de cette technique se jouent en entraînement ou en simulation.'
      : 'Use training or simulation to meet this ability’s conditions.'
  if (surface === 'practice')
    return fr
      ? 'Ouvrez l’entraînement pour essayer cette technique sans modifier la page.'
      : 'Open training to try this ability without changing the page.'
  return targetHint(surface, profile, fr)
}

function targetHint(surface: NenSurface, profile: HatsuProfile, fr: boolean) {
  if (surface === 'site' && needsMap(profile))
    return fr
      ? 'Sélectionnez un personnage sur la carte du navire.'
      : 'Select a character on the ship map.'
  if (surface === 'rules' || surface === 'world') return profile.rule
  return profile.instruction
}
