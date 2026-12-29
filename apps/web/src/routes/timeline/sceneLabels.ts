import type { Scene } from './navigation'
import type { Locale } from '$lib/i18n'
import { publicText } from '$lib/i18n/publicText'
import { page } from '$app/state'
export function timeLabel(event: Scene['event'], chronological: boolean, locale: Locale) {
  const label = publicText(event.occurredAtLabel, locale, page.data.localizedContent)
  if (!label) return event.isFlashback ? '' : locale === 'fr' ? 'Date inconnue' : 'Undated'
  if (chronological) return label
  return (
    label
      .split('·')
      .at(-1)
      ?.trim()
      .replace(/(\d{1,2})h(\d{2})/gi, '$1 h $2')
      .replace(/(\d)-(\d)/, '$1 – $2') ?? label
  )
}
export function isInactiveUse(use: Scene['event']['abilityUses'][number]) {
  return use.status === 'FAILED' || use.status === 'PREVENTED' || use.status === 'EXPLAINED'
}
