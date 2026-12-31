import { readableEvent } from '@black-whale/archive/server/eventReveals'

// The caller provides the canonical events already limited by the reader's cookie.
// Resolve a public catalogue slug to the internal event key expected by the form.
export function forkEvent(
  events: { id: string; sourceId?: string | null }[],
  params: URLSearchParams,
  limit?: number,
) {
  const requested = params.get('eventId')
  if (!requested) return null
  const match = events.find((event) => event.sourceId === requested || event.id === requested)
  return match && readableEvent(match.sourceId, limit) ? match.id : null
}
