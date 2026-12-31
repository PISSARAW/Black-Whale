import type {
  Body as StoredBody,
  Consciousness as StoredConsciousness,
} from '@black-whale/database'
import type { Body, Consciousness } from '@black-whale/domain'

export function domainBody(body: StoredBody): Body {
  return {
    id: body.id,
    originalCharacterId: body.originalCharacterId ?? undefined,
    label: body.label,
    bodyType: body.bodyType as Body['bodyType'],
    firstVisibleEventId: body.firstVisibleEventId,
  }
}

export function domainConsciousness(
  consciousness: StoredConsciousness | null,
): Consciousness | null {
  return consciousness
    ? {
        id: consciousness.id,
        originCharacterId: consciousness.originCharacterId ?? undefined,
        label: consciousness.label,
        consciousnessType: consciousness.consciousnessType as Consciousness['consciousnessType'],
        firstVisibleEventId: consciousness.firstVisibleEventId,
      }
    : null
}
