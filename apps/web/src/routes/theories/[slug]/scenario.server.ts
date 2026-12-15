import { relations } from '$lib/server/warRelations'
import { consequences } from '$lib/server/theories/arena'
import { theories } from '$lib/server/theories/catalog'
import { registryAt } from '$lib/server/theories/registry'
import type { Locale } from '$lib/i18n/config'

export function scenario(id: string, chapter: number, locale: Locale) {
  const entries = registryAt(theories, chapter)
  const entry = entries.find((item) => item.id === id)
  if (!entry) return null
  const actors = new Set(entry.current.hypotheses.flatMap((h) => h.actors))
  const edges = relations(locale).filter(
    (edge) => edge.chapter <= chapter && (actors.has(edge.from) || actors.has(edge.to)),
  )
  return { edges, links: consequences(entries, id) }
}
