import { timeWindow, windowLabel } from './timeWindows'
import type { Locale } from '$lib/i18n'
import { publicText } from '$lib/i18n/publicText'
import type { Scene } from './navigation'
import { daysOf } from './timeScale'

type Event = Scene['event']
type Mode = 'full' | 'short'

export function precision(event: Event) {
  if (!event.occurredAtLabel) return 'unknown'
  if (event.occurredAtHours === null) {
    if (timeWindow(event)) return 'range'
    const days = daysOf(event)
    return days && days[0] !== days[1] ? 'span' : 'day'
  }
  if (event.occurredAtLatest !== null && event.occurredAtLatest > event.occurredAtHours)
    return 'range'
  return event.occurredAtBasis === 'stated' ? 'stated' : 'derived'
}

function compactClock(mode: Mode, event: Event) {
  return mode === 'short' && event.occurredAtHours !== null
}

export function clockLabel(event: Event, locale: Locale, mode: Mode = 'full') {
  const full = publicText(event.occurredAtLabel, locale)
  if (!full) return locale === 'fr' ? 'Non daté' : 'Undated'
  const window = timeWindow(event)
  if (window) {
    const range = windowLabel(window, locale)
    return mode === 'full' ? full + ' · ' + range : range
  }
  const estimate = event.occurredAtBasis === 'derived' || full.startsWith('≈')
  const plain = full.replace(/^≈\s*/, '')
  const compact = compactClock(mode, event)
  const label = compact ? plain.split('·').at(-1)!.trim() : plain
  const formatted = label.replace(/(\d{1,2})h(\d{2})/g, '$1 h $2').replace(/(\d)-(\d)/, '$1 – $2')
  return (estimate ? '≈ ' : '') + formatted
}

const explanations = {
  stated: ['Heure indiquée dans la scène.', 'Time stated in the scene.'],
  derived: [
    'Heure estimée à partir d’un autre repère du voyage.',
    'Time inferred from another point in the voyage.',
  ],
  range: [
    'La scène se situe dans cet intervalle. Son heure exacte est inconnue.',
    'The scene falls within this interval. The exact time is unknown.',
  ],
  span: [
    'Les repères qui entourent la scène permettent seulement de situer une plage de jours.',
    'Surrounding events only establish a range of days.',
  ],
  day: ['Le jour est connu, sans heure précise.', 'The day is known, but the time is unspecified.'],
  estimatedDay: [
    'Le jour est estimé. Aucune heure précise n’est établie.',
    'The day is estimated. No exact time is established.',
  ],
  bracket: [
    'Les événements qui encadrent la scène la situent ce jour-là, sans en préciser l’heure.',
    'Surrounding events establish the day, but not the time.',
  ],
  unknown: [
    'Aucun repère ne permet de dater cette scène.',
    'No date is established for this scene.',
  ],
  reported: ['Heure rapportée par la communauté.', 'Time reported by the community.'],
}

export function clockNote(event: Event, locale: Locale) {
  const kind = precision(event)
  const community = event.occurredAtSource === 'community'
  const lang = locale === 'fr' ? 0 : 1
  if (kind === 'stated' && community) return explanations.reported[lang]
  if (kind === 'day' && event.occurredAtBasis === 'bracketed') return explanations.bracket[lang]
  if (kind === 'day' && event.occurredAtBasis === 'derived') return explanations.estimatedDay[lang]
  return explanations[kind][lang]
}
